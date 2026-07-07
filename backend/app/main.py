import logging
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .safety_filter import check_input_safety
from .llm_service import get_llm_response
from .output_filter import check_output_safety

logger = logging.getLogger("uvicorn.error")

app = FastAPI(title="Health Assistant API")

# By default, allow any origin — safe here because this API takes no
# cookies/credentials, and it keeps the first deploy zero-config.
# To lock it down later, set ALLOWED_ORIGINS on Render to a comma-separated
# list, e.g. "https://sehat-sathi-frontend.onrender.com".
_extra_origins = [
    o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()
]
_allow_origins = _extra_origins or ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allow_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


class HistoryTurn(BaseModel):
    role: str  # "user" or "model"
    text: str


class ChatRequest(BaseModel):
    message: str
    age: int | None = None
    is_pregnant: bool = False
    history: list[HistoryTurn] = []


class ChatResponse(BaseModel):
    reply: str
    blocked: bool
    reason: str | None = None


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    # --- Layer 1: input filter (hard boundary) ---
    input_check = check_input_safety(req.message, req.age, req.is_pregnant)
    if input_check["blocked"]:
        return ChatResponse(
            reply=input_check["message"],
            blocked=True,
            reason=input_check["reason"],
        )

    # --- Layer 2: LLM call (soft boundary via system prompt) ---
    history = [(turn.role, turn.text) for turn in req.history]
    try:
        raw_reply = get_llm_response(req.message, history=history)
    except Exception:
        logger.exception("LLM call failed")
        return ChatResponse(
            reply=(
                "Abhi AI se jawab nahi mil paaya (server ya API key mein "
                "dikkat ho sakti hai). Backend terminal mein error dekhein, "
                "ya thodi der baad dobara try karein."
            ),
            blocked=False,
            reason="llm_call_failed",
        )

    # --- Layer 3: output filter (safety net) ---
    output_check = check_output_safety(raw_reply)

    return ChatResponse(
        reply=output_check["message"],
        blocked=not output_check["safe"],
        reason=None if output_check["safe"] else "output_filter_triggered",
    )