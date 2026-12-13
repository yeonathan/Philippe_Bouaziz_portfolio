"""Local Python backend. Run: python server.py"""
from pathlib import Path
from typing import Literal
import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from engine import answer, remember

app = FastAPI(title="NEHUS SILVER V3")
class Document(BaseModel):
    id: str = Field(min_length=1, max_length=60, pattern=r"^[A-Za-z0-9_-]+$")
    name: str = Field(min_length=1, max_length=200)
    text: str = Field(min_length=1, max_length=200000)
class Question(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    docs: list[Document] = Field(max_length=20)
    language: Literal["fr","en"] = "fr"

@app.get("/api/health")
def health():
    return {"service":"nexus-v3", "generative_configured":bool(os.getenv("OPENAI_API_KEY") and os.getenv("NEXUS_MODEL"))}

@app.post("/api/ask")
def ask(payload: Question):
    result = answer([d.model_dump() for d in payload.docs], payload.question, payload.language)
    if os.getenv("NEXUS_SAVE_HISTORY") == "1":
        remember(payload.question, result)
    return result

from fastapi.responses import FileResponse
@app.get("/")
@app.get("/index.html")
def index():
    return FileResponse(Path(__file__).parent / "index.html")
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
