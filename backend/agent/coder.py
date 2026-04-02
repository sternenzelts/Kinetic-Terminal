import json
from google import genai
from google.genai import types
from agent.inspector import format_schema_for_prompt


# The chart types we support — agent picks the most appropriate one
SUPPORTED_CHARTS = ["bar", "line", "scatter", "pie", "none"]


def build_coding_prompt(question: str, schema: dict) -> str:
    schema_str = format_schema_for_prompt(schema)

    prompt = f"""
You are a Python data analysis expert. You will write Pandas code to answer a question about a dataset.

DATASET SCHEMA:
{schema_str}

QUESTION: {question}

CRITICAL RULES:
1. The dataframe is already loaded as variable `df` — do NOT reload it
2. Store your final text answer in a variable called `result` (string)
3. If a chart would help, create it using matplotlib and save to `chart_path` variable
4. For charts, use: import matplotlib.pyplot as plt — then save with plt.savefig(chart_path, dpi=150, bbox_inches='tight')
5. Pick the best chart type from: {", ".join(SUPPORTED_CHARTS)}
6. If no chart is needed, set chart_path = None
7. Always close the plot with plt.close() after saving
8. Return ONLY valid Python code — no markdown, no explanation, no backticks
9. Keep code simple and focused — answer the question directly
10. Handle potential errors — use try/except where data might be missing

CHART STYLE RULES (dark terminal theme):
- plt.style.use('dark_background')
- Use color #00FF41 for primary bars/lines
- Figure size: plt.figure(figsize=(10, 5))

REQUIRED OUTPUT FORMAT — respond with ONLY this JSON:
{{
  "reasoning": "one sentence explaining your approach",
  "chart_type": "bar|line|scatter|pie|none",
  "code": "your complete python code here"
}}

Return ONLY the JSON. No explanation, no markdown, no preamble.
""".strip()

    return prompt


def generate_code(question: str, schema: dict, config: dict = None) -> dict:
    # Default parameters if config is missing
    model_name = config.get("model", "gemini-2.5-flash") if config else "gemini-2.5-flash"
    temperature = config.get("temperature", 0.1) if config else 0.1
    
    prompt = build_coding_prompt(question, schema)

    # ask Gemini to write the code
    client = genai.Client()
    response = client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction="You are a Python data analysis expert. You only respond with valid JSON containing Python code. Never add markdown or explanation outside the JSON.",
            response_mime_type="application/json",
            temperature=temperature
        )
    )

    raw = response.text.strip()

    try:
        data = json.loads(raw)
        return {
            "reasoning": data.get("reasoning", ""),
            "chart_type": data.get("chart_type", "none"),
            "code": data.get("code", ""),
            "error": None
        }
    except Exception as e:
        # if JSON parsing fails return raw as code
        return {
            "reasoning": "Direct code generation",
            "chart_type": "none",
            "code": raw,
            "error": str(e)
        }