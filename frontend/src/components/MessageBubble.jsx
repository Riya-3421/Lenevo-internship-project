export default function MessageBubble({ sender, text, blocked, onSpeak, canSpeak }) {
  const isUser = sender === "user";
  return (
    <div className={`message-row ${isUser ? "user" : "bot"}`}>
      {!isUser && <div className="avatar bot-avatar">सा</div>}
      <div className={`message-bubble ${isUser ? "user" : "bot"} ${blocked ? "blocked" : ""}`}>
        {blocked && <div className="blocked-tag">⚠ Doctor se sampark karein</div>}
        <p>{text}</p>
        {!isUser && !blocked && canSpeak && (
          <button className="speak-again-btn" onClick={onSpeak} aria-label="Sunein">
            🔊 Sunein
          </button>
        )}
      </div>
      {isUser && <div className="avatar user-avatar">आप</div>}
    </div>
  );
}
