const STATUS_LABEL = {
  idle: "Bolne ke liye ring par tap karein",
  listening: "Sun raha hoon...",
  thinking: "Soch raha hoon...",
  speaking: "Bol raha hoon...",
};

export default function VoiceOverlay({
  status, // "idle" | "listening" | "thinking" | "speaking"
  liveCaption,
  lastReply,
  onRingTap,
  onClose,
  onInterrupt,
}) {
  return (
    <div className="voice-overlay">
      <button className="voice-close-btn" onClick={onClose} aria-label="Voice mode band karein">
        ✕
      </button>

      <div className="voice-overlay-inner">
        <button
          className={`breathing-ring ${status}`}
          onClick={status === "speaking" ? onInterrupt : onRingTap}
          aria-label={STATUS_LABEL[status]}
        >
          <span className="ring-core" />
          <span className="ring-wave ring-wave-1" />
          <span className="ring-wave ring-wave-2" />
        </button>

        <p className="voice-status-label">{STATUS_LABEL[status]}</p>

        {liveCaption && <p className="voice-caption live">{liveCaption}</p>}
        {!liveCaption && lastReply && (
          <p className="voice-caption reply">{lastReply}</p>
        )}

        {status === "speaking" && (
          <button className="voice-interrupt-btn" onClick={onInterrupt}>
            Rokein aur bolein
          </button>
        )}
      </div>
    </div>
  );
}
