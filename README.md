# Sehat Sathi — AI Health Companion (React + Python FastAPI)

A safety-filtered health chatbot with a ChatGPT-style chat interface and a
full voice conversation mode. It only suggests approved OTC medicines, and
always routes red-flag symptoms, young children, and pregnant users to a
real doctor — no exceptions, no AI override.

## What's new in this version

- **Redesigned UI**: sidebar with chat history, patient-details panel,
  ChatGPT-style message thread.
- **Voice conversation mode**: tap the breathing ring, speak your symptoms,
  hear the reply spoken back — powered entirely by the browser's built-in
  Web Speech API (no extra API key, no audio server).
- **Conversation memory**: the assistant now remembers earlier turns in the
  same chat, so a multi-message description of symptoms is understood as one
  conversation instead of isolated messages.
- **Deploy-ready for Render**: `render.yaml` blueprint deploys both services
  in one go.

## Architecture

```
User Input (typed or spoken)
    │
Layer 1: Input Filter (safety_filter.py)   ← hard boundary, no AI
    │
    ├── BLOCKED → return "see a doctor" message directly
    │
    └── ALLOWED → Layer 2: LLM Call (llm_service.py, Gemini, with history)
                        │
                  Layer 3: Output Filter (output_filter.py) ← safety net
                        │
                  Final response (shown as text + optionally spoken aloud)
```

**This architecture is intentionally not editable by the LLM itself.** No
matter how the model is prompted or which LLM you plug in, Layer 1 and
Layer 3 are plain Python and always run. This is what keeps the app safe to
show real users — treat it as non-negotiable if you extend the project.

## Running locally

### Backend (Python / FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then paste your Gemini API key into .env
uvicorn app.main:app --reload --port 8000
```

Get a free Gemini API key at https://aistudio.google.com/apikey

Test it's running: open http://localhost:8000/health → should return `{"status": "ok"}`

### Frontend (React / Vite)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

**Voice mode note:** browser support for the Web Speech API varies.
Chrome/Edge (desktop and Android) have the best support. Safari has partial
support. Firefox does not support speech recognition — the mic button and
voice mode automatically hide themselves if the browser doesn't support it.

## Deploying to Render (one Blueprint, two services)

This repo includes `render.yaml`, so Render can create both services from
a single Blueprint:

1. Push this project to a GitHub/GitLab repo.
2. In the Render dashboard: **New → Blueprint** → select the repo.
   Render reads `render.yaml` and proposes two services:
   - `sehat-sathi-backend` (FastAPI, Python web service)
   - `sehat-sathi-frontend` (React, static site)
3. When prompted, paste your `GEMINI_API_KEY` for the backend service.
   Leave `ALLOWED_ORIGINS` and `VITE_API_BASE_URL` blank for now — click
   **Apply** to deploy.
4. Once both services are live, copy the backend's URL (e.g.
   `https://sehat-sathi-backend.onrender.com`).
5. Go to the **frontend** service → Environment → set
   `VITE_API_BASE_URL` to that backend URL → **Manual Deploy** (redeploy,
   since Vite bakes env vars in at build time).
6. *(Optional, tighter security)* Go to the **backend** service →
   Environment → set `ALLOWED_ORIGINS` to your frontend's URL (e.g.
   `https://sehat-sathi-frontend.onrender.com`) → redeploy. Until you do
   this, the backend accepts requests from any origin, which is fine for
   getting started but worth locking down before sharing the app widely.

That's it — no manual server setup, no Procfile needed, both builds have
been verified locally (`npm run build` and a backend import check both pass
cleanly against this exact code).

## How the safety system works

1. **Input filter** (`backend/app/safety_filter.py`) — checks age, pregnancy,
   and red-flag symptom keywords BEFORE calling any AI. Plain Python logic,
   100% deterministic — the LLM never sees blocked requests.
2. **LLM call** (`backend/app/llm_service.py`) — only reached if input
   passed. Uses a strict system prompt (`backend/app/config.py`) that
   restricts the model to a fixed list of approved OTC medicines, and now
   passes recent conversation history for context.
3. **Output filter** (`backend/app/output_filter.py`) — scans the LLM's
   reply for prescription-drug names before it's shown to the user, as a
   final safety net against hallucination.

## Customizing

- Approved medicines list & red-flag keywords: `backend/app/config.py`
- Minimum safe age: `backend/app/config.py` (`MIN_SAFE_AGE`)
- Disallowed drug terms for the output filter: `backend/app/output_filter.py`
- Voice language: `frontend/src/App.jsx` → `useSpeech({ lang: "hi-IN" })`
  (change to `"en-IN"`, `"en-US"`, etc.)
- How many past turns the LLM remembers: `backend/app/llm_service.py` →
  `MAX_HISTORY_TURNS`

## Using a different / better LLM

The app currently calls Google Gemini (`gemini-2.0-flash`, free tier) from
`backend/app/llm_service.py`. All model-specific code lives in that one
file, so swapping providers only touches that file plus `requirements.txt`
and `.env.example`. See the message below this project delivery for a
walkthrough of your options and how to get noticeably better answers out of
whichever model you use.

## Important note

This is an educational/internship-style project. It is **not a substitute
for professional medical advice**, and should not be used for real medical
decision-making without proper clinical review, testing, and legal
compliance (this varies significantly by country — health-advice apps often
have specific regulatory requirements).
