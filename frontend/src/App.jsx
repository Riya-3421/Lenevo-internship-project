import { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import PatientPanel from "./components/PatientPanel.jsx";
import MessageBubble from "./components/MessageBubble.jsx";
import Composer from "./components/Composer.jsx";
import VoiceOverlay from "./components/VoiceOverlay.jsx";
import { sendMessage } from "./api.js";
import { useSpeech } from "./hooks/useSpeech.js";

const SESSIONS_KEY = "sehatsathi_sessions_v1";
const PATIENT_KEY = "sehatsathi_patient_v1";
const GREETING = {
  sender: "bot",
  text:
    "Namaste! Main Sehat Sathi hoon. Apne symptoms bataiye — type karke ya mic dabakar bolkar — main general OTC guidance dunga. Serious cases mein main aapko doctor ke paas bhejunga.",
  blocked: false,
};

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && parsed.length) return parsed;
  } catch {
    // ignore corrupt storage
  }
  const id = newId();
  return [{ id, title: "Nayi Baatcheet", messages: [GREETING] }];
}

function loadPatient() {
  try {
    const raw = localStorage.getItem(PATIENT_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { age: "", isPregnant: false };
}

export default function App() {
  const [sessions, setSessions] = useState(loadSessions);
  const [activeSessionId, setActiveSessionId] = useState(() => sessions[0].id);
  const [patient, setPatient] = useState(loadPatient);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [patientPanelOpen, setPatientPanelOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("idle");

  const scrollRef = useRef(null);
  const speech = useSpeech({ lang: "hi-IN" });

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession.messages;

  useEffect(() => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(PATIENT_KEY, JSON.stringify(patient));
  }, [patient]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function updateSessionMessages(sessionId, updater) {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId ? { ...s, messages: updater(s.messages) } : s
      )
    );
  }

  function titleFromFirstMessage(text) {
    const trimmed = text.trim();
    return trimmed.length > 32 ? `${trimmed.slice(0, 32)}...` : trimmed;
  }

  async function submitText(rawText) {
    const text = rawText.trim();
    if (!text || loading) return;

    const isFirstUserMessage = messages.every((m) => m.sender !== "user");

    updateSessionMessages(activeSessionId, (prev) => [
      ...prev,
      { sender: "user", text, blocked: false },
    ]);

    if (isFirstUserMessage) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, title: titleFromFirstMessage(text) }
            : s
        )
      );
    }

    setInput("");
    setLoading(true);
    setVoiceStatus("thinking");

    try {
      const data = await sendMessage({
        message: text,
        age: patient.age,
        isPregnant: patient.isPregnant,
        history: messages,
      });
      updateSessionMessages(activeSessionId, (prev) => [
        ...prev,
        { sender: "bot", text: data.reply, blocked: data.blocked },
      ]);

      if (voiceOpen) {
        setVoiceStatus("speaking");
        speech.speak(data.reply, {
          onEnd: () => setVoiceStatus("idle"),
        });
      }
    } catch (err) {
      const errText =
        "Kuch gadbad ho gayi. Kripya backend server check karein.";
      updateSessionMessages(activeSessionId, (prev) => [
        ...prev,
        { sender: "bot", text: errText, blocked: false },
      ]);
      if (voiceOpen) {
        setVoiceStatus("speaking");
        speech.speak(errText, { onEnd: () => setVoiceStatus("idle") });
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSend() {
    submitText(input);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleSend();
  }

  function handleMicClick() {
    if (speech.isListening) {
      speech.stopListening();
      return;
    }
    speech.startListening({
      onResult: (finalText) => setInput((prev) => (prev ? `${prev} ${finalText}` : finalText)),
    });
  }

  function handleNewChat() {
    const id = newId();
    setSessions((prev) => [
      { id, title: "Nayi Baatcheet", messages: [GREETING] },
      ...prev,
    ]);
    setActiveSessionId(id);
    setSidebarOpen(false);
  }

  function handleSelectSession(id) {
    setActiveSessionId(id);
    setSidebarOpen(false);
  }

  function openVoiceMode() {
    setVoiceOpen(true);
    setVoiceStatus("idle");
  }

  function closeVoiceMode() {
    speech.stopListening();
    speech.stopSpeaking();
    setVoiceOpen(false);
    setVoiceStatus("idle");
  }

  function handleRingTap() {
    if (voiceStatus === "listening") {
      speech.stopListening();
      return;
    }
    if (voiceStatus !== "idle") return;
    setVoiceStatus("listening");
    speech.startListening({
      onResult: (finalText) => {
        setVoiceStatus("thinking");
        submitText(finalText);
      },
      onEnd: () => {
        // If nothing was captured, drop back to idle instead of hanging.
        setVoiceStatus((s) => (s === "listening" ? "idle" : s));
      },
    });
  }

  function handleInterrupt() {
    speech.stopSpeaking();
    setVoiceStatus("idle");
  }

  const lastBotReply = useMemo(() => {
    const bots = messages.filter((m) => m.sender === "bot");
    return bots.length ? bots[bots.length - 1].text : "";
  }, [messages]);

  return (
    <div className="app-shell">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onOpenPatientPanel={() => setPatientPanelOpen(true)}
        age={patient.age}
        isPregnant={patient.isPregnant}
        sidebarOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="chat-panel">
        <header className="chat-topbar">
          <button
            className="hamburger-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Menu kholein"
          >
            ☰
          </button>
          <div className="topbar-title">
            <h1>Sehat Sathi</h1>
            <p className="disclaimer">
              General OTC guidance — medical diagnosis nahi hai.
            </p>
          </div>
        </header>

        <div className="chat-window">
          {messages.map((m, i) => (
            <MessageBubble
              key={i}
              sender={m.sender}
              text={m.text}
              blocked={m.blocked}
              canSpeak={speech.supported.speak}
              onSpeak={() => speech.speak(m.text)}
            />
          ))}
          {loading && (
            <div className="typing-indicator">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        <Composer
          input={input}
          setInput={setInput}
          onSend={handleSend}
          onKeyDown={handleKeyDown}
          loading={loading}
          onMicClick={handleMicClick}
          isListening={speech.isListening}
          interimTranscript={speech.interimTranscript}
          micSupported={speech.supported.listen}
          speakSupported={speech.supported.listen && speech.supported.speak}
          onOpenVoiceMode={openVoiceMode}
        />
      </main>

      <PatientPanel
        open={patientPanelOpen}
        onClose={() => setPatientPanelOpen(false)}
        age={patient.age}
        setAge={(age) => setPatient((p) => ({ ...p, age }))}
        isPregnant={patient.isPregnant}
        setIsPregnant={(isPregnant) =>
          setPatient((p) => ({ ...p, isPregnant }))
        }
      />

      {voiceOpen && (
        <VoiceOverlay
          status={voiceStatus}
          liveCaption={speech.interimTranscript}
          lastReply={lastBotReply}
          onRingTap={handleRingTap}
          onClose={closeVoiceMode}
          onInterrupt={handleInterrupt}
        />
      )}
    </div>
  );
}
