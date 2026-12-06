# services/tts.py

import edge_tts
import uuid

async def generate_audio(text: str):

    filename = f"audio_{uuid.uuid4()}.mp3"

    communicate = edge_tts.Communicate(
        text,
        "en-US-AriaNeural"
    )

    await communicate.save(filename)

    return filename