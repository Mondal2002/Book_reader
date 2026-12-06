import os

from fastapi import FastAPI
from pydantic import BaseModel

from services.llm import clean_text
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from starlette.background import BackgroundTask
from mangum import Mangum
from services.tts import generate_audio

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://book-reader-eight-chi.vercel.app",
    ],
    allow_origin_regex=r"^https://book-reader-[a-z0-9-]+-subham-d033\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class OCRRequest(BaseModel):
    text: str

@app.get("/")
def home():
    return {"message": "hello"}

handler = Mangum(app)
@app.post("/correct")
async def correct_text(data: OCRRequest):

    corrected = clean_text(data.text)

    return {
        "corrected_text": corrected
    }



@app.post("/audio")
async def create_audio(data: OCRRequest):

    filename = await generate_audio(data.text)

    return FileResponse(
        filename,
        media_type="audio/mpeg",
        filename="book.mp3",
        background=BackgroundTask(os.remove, filename),
    )