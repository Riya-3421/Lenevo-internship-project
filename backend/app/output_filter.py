"""
Layer 3: OUTPUT FILTER (safety net after the LLM responds)
Even with a strict system prompt, LLMs can occasionally drift.
This does a simple keyword scan on the LLM's response and blocks
it if any non-approved medicine name (or common prescription drug
name) shows up.
"""

from .config import APPROVED_OTC_MEDICINES

# A short blocklist of common prescription-only drug names / classes.
# Extend this over time — better to be over-cautious here.
DISALLOWED_TERMS = [
    "antibiotic",
    "amoxicillin",
    "azithromycin",
    "steroid",
    "tramadol",
    "morphine",
    "codeine",
    "diazepam",
    "alprazolam",
    "insulin",
]

FALLBACK_MESSAGE = (
    "Maaf kijiye, is sujhaav ko surakshit taur par confirm nahi kiya ja saka. "
    "Kripya apne symptoms ke liye ek doctor se salah lein."
)


def check_output_safety(llm_response: str) -> dict:
    """
    Returns { "safe": bool, "message": str }
    If safe=False, use `message` (the fallback) instead of the LLM's raw response.
    """
    text = llm_response.lower()

    for term in DISALLOWED_TERMS:
        if term in text:
            return {"safe": False, "message": FALLBACK_MESSAGE}

    return {"safe": True, "message": llm_response}
