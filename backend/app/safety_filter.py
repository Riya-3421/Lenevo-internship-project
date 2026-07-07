"""
Layer 1: INPUT FILTER (hard boundary)
This layer runs BEFORE the LLM is ever called. It never uses AI —
it's plain, deterministic Python logic. Anything blocked here is
guaranteed blocked, no matter what the LLM might have said.
"""

from .config import MIN_SAFE_AGE, RED_FLAG_KEYWORDS

DOCTOR_MESSAGE = (
    "Aapke bataye gaye symptoms ke hisaab se, kripya turant ek doctor se sampark karein. "
    "Ye app is situation ke liye guidance nahi de sakta."
)


def check_input_safety(message: str, age: int | None, is_pregnant: bool) -> dict:
    """
    Returns a dict:
        { "blocked": bool, "reason": str | None, "message": str | None }
    If blocked=True, the caller must NOT call the LLM — respond with `message` directly.
    """
    text = message.lower()

    # 1. Red-flag keyword check — always wins, no exceptions.
    for keyword in RED_FLAG_KEYWORDS:
        if keyword in text:
            return {
                "blocked": True,
                "reason": "red_flag_keyword",
                "message": DOCTOR_MESSAGE,
            }

    # 2. Age check — very young children should always go to a doctor.
    if age is not None and age < MIN_SAFE_AGE:
        return {
            "blocked": True,
            "reason": "age_below_minimum",
            "message": (
                f"{MIN_SAFE_AGE} saal se kam umar ke bachon ke liye, kripya seedha doctor se "
                "salah lein. Ye app chhote bachon ke liye guidance nahi de sakta."
            ),
        }

    # 3. Pregnancy check — many OTC meds aren't safe in pregnancy; be conservative.
    if is_pregnant:
        return {
            "blocked": True,
            "reason": "pregnancy",
            "message": (
                "Pregnancy ke dauraan dawa suggest karna surakshit nahi hai bina doctor ki salah ke. "
                "Kripya apne gynecologist ya doctor se sampark karein."
            ),
        }

    return {"blocked": False, "reason": None, "message": None}
