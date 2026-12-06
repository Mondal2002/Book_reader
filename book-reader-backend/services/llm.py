import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

client = OpenAI(
    api_key=os.getenv("OPENROUTER_API_KEY"),
    base_url="https://openrouter.ai/api/v1"
)


def clean_text(text: str):

    response = client.chat.completions.create(
        model="openrouter/free",
        messages=[
            {
                "role": "system",
                "content": """
You are an OCR correction assistant.

Rules:
- Fix OCR errors.
- Fix punctuation.
- Fix paragraph breaks.
- Preserve original meaning.
- Do not summarize.
- Do not explain.
- Return only corrected text.
"""
            },
            {
                "role": "user",
                "content": text
            }
        ]
    )

    return response.choices[0].message.content