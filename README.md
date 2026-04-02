# STERNENZELT :: KINETIC_TERMINAL

### Autonomous Data Analysis Agent Powered by Gemini 2.5 Flash

**STERNENZELT** is a high-performance, terminal-inspired AI data agent designed to transform raw CSV data into actionable insights instantly. Built with a focus on speed, precision, and executive-level reporting, it bypasses traditional manual data cleaning and allows users to query their datasets in natural language.

---

## 🚀 Key Features

- **Autonomous Code Generation**: Leveraging Gemini 2.5 Flash to write and execute Python code in real-time.
- **Dynamic Query Suggestions**: Context-aware analysis prompts generated based on your specific dataset schema.
- **Self-Correction Engine**: If the initial analysis fails, the agent automatically diagnoses the error and retries with a corrected strategy.
- **Print-Friendly Reporting**: Aggregated session results formatted for professional, physical documentation.
- **Model Config Control**: Deep-dive tuning for temperature, token limits, and system directives.

---

## 📸 System Overview

<div align="center">
  <img src="screenshots/Screenshot 2026-04-02 113104.png" width="800" alt="Analysis View" />
  <p><em>The kinetic terminal interface in active analysis mode.</em></p>
</div>

<br />

<div align="center">
  <img src="screenshots/Screenshot 2026-04-02 114133.png" width="800" alt="Reports View" />
  <p><em>Consolidated, print-ready reporting dashboard for session summaries.</em></p>
</div>

---

## 🛠️ Technical Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: FastAPI (Python 3.10+), Pandas, Google GenAI SDK
- **Inference**: Google Gemini 2.5 Flash
- **Styling**: Vanilla CSS with custom "Kinetic" design tokens

---

## ⚙️ Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```
Create an `api.env` file in the `backend/` directory:
```env
GOOGLE_API_KEY=your_gemini_api_key_here
```
Start the server:
```bash
uvicorn main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 📄 License
This project is proprietary and custom-built for **STERNENZELT**.
