import ollama
import json
import time


def _call_ollama(resume_text: str, job_description: str) -> dict:
    prompt = f"""You are a resume parser. Extract structured information from the resume below and evaluate how well the candidate matches the job description.

Return ONLY valid JSON with this exact structure:
{{
  "name": "",
  "email": "",
  "skills": [],
  "work_experience": [
    {{
      "company": "",
      "role": "",
      "start_date": "",
      "end_date": "",
      "description": ""
    }}
  ],
  "education": [
    {{
      "institution": "",
      "degree": "",
      "graduation_year": ""
    }}
  ],
  "certifications": [],
  "projects": [
    {{
      "name": "",
      "description": ""
    }}
  ],
  "experience_summary": "",
  "match_score": 0
}}

Rules:
- Return ONLY raw JSON. No markdown, no explanations, no code fences.
- Do not invent experience not present in the resume.
- Missing fields must be empty arrays or empty strings.
- skills must be a list of strings.
- match_score must be 0-100 representing how well this resume matches the job description.
- email may be empty string if not found.
- Use consistent date formatting.

Job Description:
{job_description}

Resume:
{resume_text}
"""

    response = ollama.chat(
        model="llama3.1:8b",
        messages=[{"role": "user", "content": prompt}],
    )

    content = response["message"]["content"]
    start = content.index("{")
    end = content.rindex("}") + 1
    return json.loads(content[start:end])


def _defaults():
    return {
        "name": "",
        "email": "",
        "skills": [],
        "work_experience": [],
        "education": [],
        "certifications": [],
        "projects": [],
        "experience_summary": "",
        "match_score": 0,
    }


def parse_resume(resume_text: str, job_description: str) -> dict:
    for attempt in range(2):
        try:
            result = _call_ollama(resume_text, job_description)
            if not isinstance(result, dict):
                raise ValueError("Not a dict")
            return result
        except Exception:
            time.sleep(0.5)
    return _defaults()
