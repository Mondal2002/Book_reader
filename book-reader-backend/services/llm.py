
import os
from dotenv import load_dotenv
from groq import AsyncGroq

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise RuntimeError("GROQ_API_KEY is missing from environment variables")

client = AsyncGroq(api_key=api_key)

MODEL = "openai/gpt-oss-120b"

SYSTEM_PROMPT = """
You are an OCR text correction assistant.

Your task is to correct text extracted from book pages.

Rules:
- Correct spelling and obvious OCR recognition errors.
- Fix punctuation and paragraph breaks.
- Preserve the original meaning and wording.
- Do not summarize or unnecessarily rewrite sentences.
- Do not add explanations or comments.
- Preserve headings, lists, and paragraph structure.
- If a word is unclear, prefer the original text over guessing.
- Return only the corrected text.
"""


async def clean_text(text: str) -> str:

    if not text or not text.strip():
        return text

    response = await client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": text
            }
        ],
        temperature=0.1,
        max_completion_tokens=8192,
    )

    corrected = response.choices[0].message.content

    if not corrected:
        raise RuntimeError("Groq returned an empty response")

    return corrected.strip()
