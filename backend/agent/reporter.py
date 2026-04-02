from google import genai
from google.genai import types
import json


def generate_report(
    question: str,
    result: str,
    schema: dict,
    steps: list,
    chart_type: str,
    attempts: int,
    config: dict = None
) -> dict:
    # Default parameters if config is missing
    model_name = config.get("model", "gemini-2.5-flash") if config else "gemini-2.5-flash"
    temperature = config.get("temperature", 0.1) if config else 0.1
    """
    Takes the raw analysis result and generates a polished written summary.
    This is the final step — turns raw data output into a readable report.
    """

    # build context for the report prompt
    column_names = [col["name"] for col in schema["columns"]]
    dataset_info = f"{schema['rows']} rows x {schema['cols']} columns — {', '.join(column_names)}"

    prompt = f"""
You are a data analyst writing a concise executive summary of an analysis result.

ORIGINAL QUESTION: {question}

DATASET: {dataset_info}

RAW ANALYSIS RESULT:
{result}

ANALYSIS METADATA:
- Chart type used: {chart_type}
- Execution attempts needed: {attempts}
- Number of reasoning steps: {len(steps)}

INSTRUCTIONS:
1. Write a clear, concise summary of the findings in 2-4 sentences
2. Highlight the most important insight from the result
3. Mention any caveats or limitations if relevant
4. Use plain language — no code, no jargon
5. Do NOT repeat the question — just answer it directly

REQUIRED OUTPUT FORMAT — respond with ONLY this JSON:
{{
  "summary": "your 2-4 sentence executive summary here",
  "key_insight": "the single most important finding in one sentence",
  "confidence": "high|medium|low",
  "confidence_reason": "one sentence explaining confidence level"
}}

Return ONLY the JSON. No explanation, no markdown, no preamble.
""".strip()

    try:
        client = genai.Client()
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction="You are a data analyst. You only respond with valid JSON. Never add text outside the JSON.",
                response_mime_type="application/json",
                temperature=temperature
            )
        )

        raw = response.text.strip()
        data = json.loads(raw)

        return {
            "summary": data.get("summary", result),
            "key_insight": data.get("key_insight", ""),
            "confidence": data.get("confidence", "medium"),
            "confidence_reason": data.get("confidence_reason", ""),
            "error": None
        }

    except Exception as e:
        # fallback — return raw result as summary
        return {
            "summary": result,
            "key_insight": "",
            "confidence": "low",
            "confidence_reason": "Report generation failed — showing raw result",
            "error": str(e)
        }


def build_reasoning_summary(steps: list) -> list:
    """
    Formats the raw steps array into clean cards for the UI.
    Each card has a label, message, type, and icon.
    """

    # map step types to terminal-style icons and colors
    type_config = {
        "execute": {
            "icon": "play_arrow",
            "color": "blue",
            "label_prefix": "EXEC"
        },
        "success": {
            "icon": "check_circle",
            "color": "green",
            "label_prefix": "OK"
        },
        "error": {
            "icon": "error",
            "color": "red",
            "label_prefix": "ERR"
        },
        "retry": {
            "icon": "refresh",
            "color": "yellow",
            "label_prefix": "RETRY"
        },
        "fix": {
            "icon": "build",
            "color": "orange",
            "label_prefix": "FIX"
        },
    }

    formatted = []
    for step in steps:
        config = type_config.get(step["type"], {
            "icon": "info",
            "color": "gray",
            "label_prefix": "INFO"
        })

        formatted.append({
            "step": step["step"],
            "label": step["label"],
            "message": step["message"],
            "type": step["type"],
            "icon": config["icon"],
            "color": config["color"],
        })

    return formatted
