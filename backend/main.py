import os
import io
import base64
import pandas as pd
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
from dotenv import load_dotenv

if os.path.exists("api.env"):
    load_dotenv("api.env")
else:
    load_dotenv()

from agent.inspector import inspect_csv, generate_suggested_queries
from agent.coder import generate_code
from agent.executor import execute_with_retry
from agent.reporter import generate_report, build_reasoning_summary


app = FastAPI(title="Data Analysis Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── In-memory session store ────────────────────────────────────────────────────
# stores uploaded CSVs and analysis results per session
# key = session_id, value = { df, schema, results }
sessions: dict = {}


# ── Response Models ────────────────────────────────────────────────────────────

class AnalysisResponse(BaseModel):
    session_id: str
    question: str
    result: str
    summary: str
    key_insight: str
    confidence: str
    confidence_reason: str
    chart_base64: Optional[str] = None     # chart as base64 PNG string
    chart_type: str
    steps: list                             # reasoning chain for UI
    final_code: str                         # the code that ran
    attempts: int                           # how many retries were needed
    success: bool


class SchemaResponse(BaseModel):
    session_id: str
    filename: str
    rows: int
    cols: int
    columns: list
    numeric_stats: dict
    preview_rows: list = []
    suggested_queries: list = []


# ── Routes ─────────────────────────────────────────────────────────────────────

# health check
@app.get("/health")
def health():
    return {"status": "ok"}


# Step 1 — upload CSV and inspect it
# frontend uploads file, backend returns schema for display
@app.post("/upload", response_model=SchemaResponse)
async def upload_csv(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    file_bytes = await file.read()

    try:
        # inspect the CSV — extract schema, sample rows, stats
        schema = inspect_csv(file_bytes, file.filename)

        # load into pandas DataFrame and store in session
        df = pd.read_csv(io.BytesIO(file_bytes))

        # use filename as session ID for simplicity
        session_id = file.filename.replace(" ", "_").replace(".csv", "")

        sessions[session_id] = {
            "df": df,
            "schema": schema,
            "history": []
        }

        # Get preview rows for frontend table
        preview_df = df.head(10).fillna("")
        preview_rows = preview_df.to_dict(orient="records")

        return SchemaResponse(
            session_id=session_id,
            filename=schema["filename"],
            rows=schema["rows"],
            cols=schema["cols"],
            columns=schema["columns"],
            numeric_stats=schema["numeric_stats"],
            preview_rows=preview_rows,
            suggested_queries=[] # Suggested queries will be requested separately if needed or generated with default
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process CSV: {str(e)}")


# Step 2 — run the agent on a question
# this is the main endpoint — does everything:
# generate code → execute → retry on error → generate report
@app.post("/analyze", response_model=AnalysisResponse)
async def analyze(
    session_id: str = Form(...),
    question: str = Form(...),
    model_name: Optional[str] = Form("gemini-2.5-flash"),
    temperature: Optional[float] = Form(0.1)
):
    config = {
        "model": model_name,
        "temperature": temperature
    }
    # check session exists
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Please upload a CSV first.")

    session = sessions[session_id]
    df = session["df"]
    schema = session["schema"]

    try:
        # Step 1 — generate code
        code_result = generate_code(question, schema, config=config)

        if not code_result["code"]:
            raise HTTPException(status_code=500, detail="Agent failed to generate code")

        # Step 2 — execute code with retry logic
        exec_result = execute_with_retry(
            initial_code=code_result["code"],
            df=df,
            question=question,
            schema=schema,
            config=config
        )

        # Step 3 — generate written report
        report = generate_report(
            question=question,
            result=exec_result["result"] or "No result produced",
            schema=schema,
            steps=exec_result["steps"],
            chart_type=code_result["chart_type"],
            attempts=exec_result["attempts"],
            config=config
        )

        # Step 4 — convert chart to base64 if it exists
        chart_base64 = None
        if exec_result.get("chart_path"):
            try:
                with open(exec_result["chart_path"], "rb") as f:
                    chart_bytes = f.read()
                chart_base64 = base64.b64encode(chart_bytes).decode("utf-8")
                # clean up temp file
                os.remove(exec_result["chart_path"])
            except Exception:
                chart_base64 = None

        # Step 5 — format reasoning steps for UI
        formatted_steps = build_reasoning_summary(exec_result["steps"])

        # store in history
        history_entry = {
            "question": question,
            "summary": report["summary"],
            "chart_type": code_result["chart_type"],
            "success": exec_result["success"]
        }
        session["history"].append(history_entry)

        return AnalysisResponse(
            session_id=session_id,
            question=question,
            result=exec_result["result"] or "",
            summary=report["summary"],
            key_insight=report["key_insight"],
            confidence=report["confidence"],
            confidence_reason=report["confidence_reason"],
            chart_base64=chart_base64,
            chart_type=code_result["chart_type"],
            steps=formatted_steps,
            final_code=exec_result["final_code"],
            attempts=exec_result["attempts"],
            success=exec_result["success"]
        )

    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "quota" in error_msg.lower() or "exhausted" in error_msg.lower():
            raise HTTPException(
                status_code=429, 
                detail="RATE LIMIT EXCEEDED: The selected model is currently overloaded or out of quota. Please choose a different model in Config or try again later."
            )
        raise HTTPException(status_code=500, detail=f"Analysis failed: {error_msg}")


# get session schema — useful when frontend reloads
@app.get("/session/{session_id}")
def get_session(session_id: str):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    session = sessions[session_id]
    return {
        "session_id": session_id,
        "schema": session["schema"],
        "history": session["history"]
    }


# get analysis history for a session
@app.get("/history/{session_id}")
def get_history(session_id: str):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"history": sessions[session_id]["history"]}


# New endpoint to generate suggestions with specific config
@app.post("/suggestions")
async def get_suggestions(
    session_id: str = Form(...),
    model_name: Optional[str] = Form("gemini-2.5-flash"),
    temperature: Optional[float] = Form(0.1)
):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    
    schema = sessions[session_id]["schema"]
    config = {"model": model_name, "temperature": temperature}
    suggestions = generate_suggested_queries(schema, config=config)
    return {"suggestions": suggestions}


# clear a session
@app.delete("/session/{session_id}")
def clear_session(session_id: str):
    if session_id in sessions:
        del sessions[session_id]
    return {"message": "Session cleared"}


# list all active sessions
@app.get("/sessions")
def list_sessions():
    return {
        "sessions": [
            {
                "session_id": sid,
                "filename": data["schema"]["filename"],
                "rows": data["schema"]["rows"],
                "cols": data["schema"]["cols"],
                "analyses": len(data["history"])
            }
            for sid, data in sessions.items()
        ]
    }
