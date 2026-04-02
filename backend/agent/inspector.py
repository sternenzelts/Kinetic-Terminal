import pandas as pd
import json
from google import genai
from google.genai import types


# Reads a CSV file and extracts everything the agent needs to understand it
# before writing any code — column names, types, shape, and sample rows
def inspect_csv(file_bytes: bytes, filename: str) -> dict:

    # load the CSV from raw bytes into a pandas DataFrame
    import io
    df = pd.read_csv(io.BytesIO(file_bytes))

    # get basic shape info
    rows, cols = df.shape

    # build column metadata — name, data type, and null count
    columns = []
    for col in df.columns:
        columns.append({
            "name": col,
            "type": str(df[col].dtype),          # int64, float64, object, etc.
            "null_count": int(df[col].isnull().sum()),
            "sample_values": df[col].dropna().head(3).tolist()  # first 3 non-null values
        })

    # get a small sample of the actual data (first 5 rows as dict)
    sample_rows = df.head(5).to_dict(orient="records")

    # get basic stats for numeric columns only
    numeric_stats = {}
    for col in df.select_dtypes(include=["number"]).columns:
        numeric_stats[col] = {
            "min": float(df[col].min()),
            "max": float(df[col].max()),
            "mean": round(float(df[col].mean()), 2),
            "std": round(float(df[col].std()), 2),
        }

    return {
        "filename": filename,
        "rows": rows,
        "cols": cols,
        "columns": columns,
        "sample_rows": sample_rows,
        "numeric_stats": numeric_stats,
    }


# Converts the inspection result into a readable string
# This gets injected into the agent's prompt so Ollama understands the data
def format_schema_for_prompt(schema: dict) -> str:
    lines = []
    lines.append(f"Dataset: {schema['filename']}")
    lines.append(f"Shape: {schema['rows']} rows x {schema['cols']} columns")
    lines.append("")
    lines.append("Columns:")

    for col in schema["columns"]:
        sample = ", ".join(str(v) for v in col["sample_values"])
        lines.append(
            f"  - {col['name']} ({col['type']}) | nulls: {col['null_count']} | samples: {sample}"
        )

    lines.append("")
    lines.append("Numeric Summary:")
    for col, stats in schema["numeric_stats"].items():
        lines.append(
            f"  - {col}: min={stats['min']}, max={stats['max']}, mean={stats['mean']}, std={stats['std']}"
        )

    lines.append("")
    lines.append("First 3 rows:")
    for i, row in enumerate(schema["sample_rows"][:3]):
        lines.append(f"  Row {i+1}: {json.dumps(row)}")

    return "\n".join(lines)


def generate_suggested_queries(schema: dict, config: dict = None) -> list[str]:
    # Default parameters if config is missing
    model_name = config.get("model", "gemini-2.5-flash") if config else "gemini-2.5-flash"
    temperature = config.get("temperature", 0.1) if config else 0.1
    
    schema_str = format_schema_for_prompt(schema)
    prompt = f"""
You are an expert data analyst. Based on the following dataset schema, suggest exactly 5 analytical questions that a user could ask.
The questions should be natural, varied, and insightful. They can ask for aggregations, distributions, or trends. Keep them concise.

DATASET SCHEMA:
{schema_str}

REQUIRED OUTPUT FORMAT:
["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"]
"""
    try:
        client = genai.Client()
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction="You only respond with a valid JSON array of 5 strings. No markdown.",
                response_mime_type="application/json",
                temperature=temperature
            )
        )
        data = json.loads(response.text.strip())
        if isinstance(data, list) and len(data) > 0:
            return [str(q) for q in data][:5]
    except Exception as e:
        error_msg = str(e)
        return [
            f"⚠️ Model API Error: {error_msg}",
            "Please check your Model Config and API key."
        ]

    return [
        "What are the main statistics for the numeric columns?",
        "Are there any correlations between the numeric fields?",
        "Which column has the most missing values?",
        "Show me a breakdown of the categorical columns.",
        "What are some interesting trends in this data?",
    ]
