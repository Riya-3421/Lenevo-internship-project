// In production (Render), VITE_API_BASE_URL is injected at build time.
// Locally, it falls back to the FastAPI dev server.
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export async function sendMessage({ message, age, isPregnant, history }) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      age: age ? Number(age) : null,
      is_pregnant: isPregnant,
      // Prior turns so the assistant keeps context across the conversation.
      history: (history || []).map((m) => ({
        role: m.sender === "user" ? "user" : "model",
        text: m.text,
      })),
    }),
  });

  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }

  return res.json();
}
