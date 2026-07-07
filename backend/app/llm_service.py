"""
Layer 2: LLM CALL (soft boundary via system prompt)
Only reached if the input filter did NOT block the request.
"""

from groq import Groq
from .config import GROQ_API_KEY, SYSTEM_PROMPT, APPROVED_OTC_MEDICINES

MODEL_NAME = "llama-3.3-70b-versatile"
MAX_HISTORY_TURNS = 12

_client = Groq(api_key=GROQ_API_KEY)

_SYSTEM_PROMPT = SYSTEM_PROMPT.format(
    approved_meds=", ".join(APPROVED_OTC_MEDICINES)
)


def get_llm_response(user_message: str, history: list[tuple[str, str]] | None = None) -> str:
    history = history or []
    trimmed = history[-MAX_HISTORY_TURNS:]

    messages = [{"role": "system", "content": _SYSTEM_PROMPT}]
    for role, text in trimmed:
        messages.append({
            "role": "assistant" if role == "model" else "user",
            "content": text,
        })
    messages.append({"role": "user", "content": user_message})

    response = _client.chat.completions.create(
        model=MODEL_NAME,
        messages=messages,
    )
    return response.choices[0].message.content.strip()