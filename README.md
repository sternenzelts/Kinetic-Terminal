# KINETIC_TERMINAL
### Autonomous Data Analysis Agent · Powered by Gemini 2.5 Flash

> Upload a CSV. Ask anything in plain English. Watch the agent write code, execute it, self-correct on failure, and deliver an executive-grade report — all in seconds.

---

## Screenshots

![Analysis View](screenshots/Screenshot%202026-04-02%20113104.png)
*Active analysis mode — reasoning chain, live code execution, visualization*

![Reports View](screenshots/Screenshot%202026-04-02%20114133.png)
*Print-ready reporting dashboard — session summaries, confidence scores, export*

---

## What It Does

| Feature | Description |
|---|---|
| **Natural Language Queries** | Ask questions about your data in plain English |
| **Autonomous Code Generation** | Gemini 2.5 Flash writes and executes Pandas code in real-time |
| **Self-Correction Engine** | On failure, the agent reads the error and retries with a fixed strategy (up to 3 attempts) |
| **Dynamic Query Suggestions** | Context-aware prompts generated from your dataset schema — no guessing |
| **Chart Generation** | Auto-generates bar, line, scatter, and pie charts styled for the terminal theme |
| **Executive Reporting** | Summary, key insight, confidence score, and reasoning chain per analysis |
| **Print-Ready Reports** | Consolidated session results formatted for professional documentation |
| **Analysis History** | Full session archive with chart thumbnails, reopen, and clear |
| **Model Config Control** | Tune temperature, token limits, and system directives directly in the UI |
| **Terminal Log** | Live system log at the bottom showing every agent operation |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| Backend | FastAPI (Python 3.10+) |
| AI Inference | Google Gemini 2.5 Flash via GenAI SDK |
| Data Processing | Pandas + Matplotlib |
| Code Execution | Sandboxed Python `exec()` with retry logic |
| Fonts | Space Grotesk · JetBrains Mono · Inter |

---

## Project Structure

```
Kinetic-Terminal/
├── backend/
│   ├── main.py                  # FastAPI routes
│   ├── requirements.txt
│   ├── api.env                  # Your Gemini API key (git-ignored)
│   └── agent/
│       ├── inspector.py         # CSV schema extraction
│       ├── coder.py             # Gemini code generation
│       ├── executor.py          # Sandboxed execution + retry
│       └── reporter.py          # Executive summary generation
└── frontend/
    └── src/
        ├── App.tsx
        └── components/
            ├── Sidebar.tsx
            ├── TopBar.tsx
            ├── UploadView.tsx    # CSV upload + schema preview + query input
            ├── ThinkingView.tsx  # Live reasoning chain while agent runs
            ├── ResultsView.tsx   # Chart + code + summary + steps
            ├── HistoryView.tsx   # Session archive
            └── TerminalLog.tsx   # Bottom log bar
```

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- A [Google AI Studio](https://aistudio.google.com) API key (free)

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

pip install -r requirements.txt
```

Create `backend/api.env`:
```
GOOGLE_API_KEY=your_gemini_api_key_here
```

Start the server:
```bash
uvicorn main:app --reload
```
Backend runs at `http://localhost:8000`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`

---

## How It Works

```
CSV Upload
    ↓
inspector.py   → reads schema, column types, sample rows
    ↓
coder.py       → sends schema + question to Gemini → gets Python/Pandas code
    ↓
executor.py    → runs code in sandbox → catches errors → retries up to 3x
    ↓
reporter.py    → sends result to Gemini → executive summary + confidence score
    ↓
Frontend       → renders chart + reasoning chain + code + report
```

---

## API Endpoints

```
GET  /health              → backend status
POST /upload              → ingest CSV, returns schema
POST /analyze             → run agent, returns full result
GET  /session/{id}        → get session schema + history
GET  /history/{id}        → get analysis history
DELETE /session/{id}      → clear session
```

---

## Notes

- Sessions are stored in memory — restarting the backend clears them
- Large CSVs (10k+ rows) may take longer on first analysis
- The self-correction engine retries up to 3 times before returning a failure result
- Charts are generated with `dark_background` matplotlib style and exported as base64 PNG

---

*Built by sternenzelts*