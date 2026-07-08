export default function Composer({
  input,
  setInput,
  onSend,
  onKeyDown,
  loading,
  onMicClick,
  isListening,
  interimTranscript,
  micSupported,
  onOpenVoiceMode,
  speakSupported,
}) {
  return (
    <div className="composer">
      {interimTranscript && (
        <div className="interim-transcript">{interimTranscript}</div>
      )}
      <div className="input-row">
        {micSupported && (
          <button
            type="button"
            className={`mic-btn ${isListening ? "listening" : ""}`}
            onClick={onMicClick}
            aria-label="Voice-Typing"
            title="Voice-Typing"
          >
            {isListening ? "●" : "🎙"}
          </button>
        )}

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Write your Symptoms..."
        />

        <button className="send-btn" onClick={onSend} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>

      {speakSupported && (
        <button className="voice-mode-btn" onClick={onOpenVoiceMode}>
          🎧 Start voice conversation
        </button>
      )}
    </div>
  );
}
