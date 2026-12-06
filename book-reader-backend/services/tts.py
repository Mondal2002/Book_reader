# services/tts.py

import os
import tempfile
import uuid

import edge_tts

async def generate_audio(text: str):

    filename = os.path.join(tempfile.gettempdir(), f"audio_{uuid.uuid4()}.mp3")

    communicate = edge_tts.Communicate(
        text,
        "en-US-AriaNeural"
    )

    await communicate.save(filename)

    return filename