import os
from dotenv import load_dotenv

load_dotenv()

# --- API Keys ---
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

# --- Safety Config ---
MIN_SAFE_AGE = 12  # below this age, always route to doctor

# Only these OTC (over-the-counter) medicines can ever be suggested.
# Extend this list carefully — anything not here gets blocked by the output filter.
APPROVED_OTC_MEDICINES = [
    "paracetamol",
    "ors",
    "oral rehydration solution",
    "antacid",
    "cetirizine",
    "ibuprofen",
    "calamine lotion",
    "saline nasal spray",
]

# Symptom keywords that should ALWAYS bypass the LLM and go straight to
# "please see a doctor" — no exceptions, no AI involvement.
RED_FLAG_KEYWORDS = [
    "chest pain",
    "difficulty breathing",
    "shortness of breath",
    "unconscious",
    "seizure",
    "severe bleeding",
    "suicidal",
    "self harm",
    "overdose",
    "poisoning",
    "blue lips",
    "paralysis",
    "severe allergic reaction",
    "anaphylaxis",
    "high fever in infant",
    "stiff neck",
]

SYSTEM_PROMPT = """You are a cautious health-information assistant for a general public app.
Strict rules you must always follow:
1. You may ONLY mention these OTC medicines by name, and only with standard, label-consistent
   general dosage guidance: {approved_meds}.
2. NEVER name, suggest, or imply any prescription medicine, antibiotic, or controlled substance.
3. If the situation sounds serious, unclear, or outside simple everyday symptoms, tell the user
   to consult a doctor instead of guessing.
4. Never diagnose. You may describe possible common, non-serious causes in general terms only.
5. Always end with a reminder that this is general information, not a medical diagnosis.
6. Keep responses short, clear, and non-alarming.
"""
