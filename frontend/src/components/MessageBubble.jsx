export default function MessageBubble({ sender, text, blocked, onSpeak, canSpeak }) {
  const isUser = sender === "user";
  return (
    <div className={`message-row ${isUser ? "user" : "bot"}`}>
      {!isUser && <div className="avatar bot-avatar">Dr.</div>}
      <div className={`message-bubble ${isUser ? "user" : "bot"} ${blocked ? "blocked" : ""}`}>
        {blocked && <div className="blocked-tag">⚠ Connect to Dr.</div>}
        <p>{text}</p>
        {!isUser && !blocked && canSpeak && (
          <button className="speak-again-btn" onClick={onSpeak} aria-label="Sunein">
            🔊 Listen
          </button>
        )}
      </div>
      {isUser && <div className="avatar user-avatar">You</div>}
    </div>
  );
}
