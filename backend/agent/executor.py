import pandas as pd
import matplotlib
matplotlib.use('Agg')  # use non-interactive backend — no GUI window needed
import matplotlib.pyplot as plt
import traceback
import tempfile
import os
import json


MAX_RETRIES = 3  # how many times the agent retries on error


def execute_code(code: str, df: pd.DataFrame) -> dict:
    """
    Runs the generated Python code in a controlled environment.
    Returns the result, chart path, and any error that occurred.
    """

    # create a temp file for the chart output
    chart_file = tempfile.NamedTemporaryFile(
        suffix=".png",
        delete=False,
        prefix="agent_chart_"
    )
    chart_path = chart_file.name
    chart_file.close()

    # sandbox — only these variables are available to the agent code
    # __file__ and __name__ are included to prevent common exec() errors
    sandbox = {
        "df": df.copy(),            # the dataframe
        "pd": pd,                   # pandas
        "plt": plt,                 # matplotlib
        "os": os,                   # allow os but chart_path is already set
        "chart_path": chart_path,   # where to save the chart — NEVER redefine
        "result": None,             # agent stores answer here
        "__file__": "",             # prevent __file__ is not defined errors
        "__name__": "__main__",     # prevent __name__ errors
    }

    try:
        # execute the generated code inside the sandbox
        exec(code, sandbox)

        result = sandbox.get("result", None)
        chart_saved = sandbox.get("chart_path", None)

        # check if chart was actually saved to the temp path
        if chart_saved and os.path.exists(chart_saved) and os.path.getsize(chart_saved) > 0:
            chart_output = chart_saved
        else:
            # clean up empty temp file
            if os.path.exists(chart_path):
                os.remove(chart_path)
            chart_output = None

        return {
            "success": True,
            "result": str(result) if result is not None else "Analysis complete.",
            "chart_path": chart_output,
            "error": None,
            "code_executed": code
        }

    except Exception as e:
        # clean up temp file on error
        if os.path.exists(chart_path):
            os.remove(chart_path)

        return {
            "success": False,
            "result": None,
            "chart_path": None,
            "error": str(e),
            "traceback": traceback.format_exc(),
            "code_executed": code
        }


def build_fix_prompt(original_code: str, error: str, question: str, schema_str: str) -> str:
    """
    When code fails, builds a new prompt asking Gemini to fix it.
    Includes the original code + error message so the agent knows what went wrong.
    """
    return f"""
You are a Python data analysis expert. Your previous code had an error. Fix it.

ORIGINAL QUESTION: {question}

DATASET SCHEMA:
{schema_str}

YOUR PREVIOUS CODE:
{original_code}

ERROR MESSAGE:
{error}

CRITICAL RULES:
1. The dataframe is already loaded as variable `df` — do NOT reload it
2. Store your final text answer in a variable called `result` (string)
3. chart_path variable is already defined — use plt.savefig(chart_path) to save charts
4. NEVER redefine chart_path, NEVER use os.path.dirname(__file__), NEVER use __file__
5. If no chart is needed, do NOT touch chart_path at all
6. Always close the plot with plt.close() after saving
7. Fix the specific error — don't rewrite everything unnecessarily

REQUIRED OUTPUT FORMAT — respond with ONLY this JSON:
{{
  "reasoning": "what was wrong and how you fixed it",
  "chart_type": "bar|line|scatter|pie|none",
  "code": "your fixed python code here"
}}

Return ONLY the JSON. No explanation, no markdown, no preamble.
""".strip()


def execute_with_retry(
    initial_code: str,
    df: pd.DataFrame,
    question: str,
    schema: dict,
    on_retry=None,
    config: dict = None
) -> dict:
    # Default parameters if config is missing
    model_name = config.get("model", "gemini-2.5-flash") if config else "gemini-2.5-flash"
    temperature = config.get("temperature", 0.1) if config else 0.1
    """
    Main entry point — runs code, catches errors, retries up to MAX_RETRIES times.
    Each retry asks Gemini to fix the broken code.
    """
    from google import genai
    from google.genai import types
    from agent.inspector import format_schema_for_prompt

    schema_str = format_schema_for_prompt(schema)
    code = initial_code
    steps = []
    attempt = 0

    while attempt < MAX_RETRIES:
        attempt += 1

        steps.append({
            "step": attempt,
            "type": "execute",
            "label": f"ATTEMPT_{attempt}",
            "message": f"Executing generated code (attempt {attempt}/{MAX_RETRIES})"
        })

        result = execute_code(code, df)

        if result["success"]:
            steps.append({
                "step": attempt,
                "type": "success",
                "label": "EXECUTION_SUCCESS",
                "message": "Code executed successfully"
            })
            return {
                "success": True,
                "result": result["result"],
                "chart_path": result["chart_path"],
                "steps": steps,
                "final_code": code,
                "attempts": attempt
            }

        # code failed — log the error
        steps.append({
            "step": attempt,
            "type": "error",
            "label": "EXECUTION_ERROR",
            "message": f"Error: {result['error']}"
        })

        if attempt >= MAX_RETRIES:
            break

        # ask Gemini to fix the code
        steps.append({
            "step": attempt,
            "type": "retry",
            "label": "AGENT_RETRY",
            "message": "Asking agent to fix the error..."
        })

        if on_retry:
            on_retry(attempt, result["error"])

        fix_prompt = build_fix_prompt(code, result["error"], question, schema_str)

        try:
            client = genai.Client()
            fix_response = client.models.generate_content(
                model=model_name,
                contents=fix_prompt,
                config=types.GenerateContentConfig(
                    system_instruction="You are a Python expert. Fix the broken code. Return only valid JSON with the fixed code. NEVER use __file__ or redefine chart_path.",
                    response_mime_type="application/json",
                    temperature=temperature
                )
            )

            raw = fix_response.text.strip()
            data = json.loads(raw)
            code = data.get("code", code)

            steps.append({
                "step": attempt,
                "type": "fix",
                "label": "CODE_FIXED",
                "message": data.get("reasoning", "Code updated")
            })

        except Exception as e:
            steps.append({
                "step": attempt,
                "type": "error",
                "label": "FIX_FAILED",
                "message": f"Could not parse fix: {str(e)}"
            })

    # all retries exhausted
    return {
        "success": False,
        "result": "Agent could not complete the analysis after multiple attempts.",
        "chart_path": None,
        "steps": steps,
        "final_code": code,
        "attempts": attempt
    }