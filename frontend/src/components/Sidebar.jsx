export default function Sidebar({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onOpenPatientPanel,
  age,
  isPregnant,
  sidebarOpen,
  onClose,
}) {
  return (
    <>
      {sidebarOpen && <div className="sidebar-scrim" onClick={onClose} />}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">DR</span>
          <span className="brand-name">Riya Gupta</span>
        </div>

        <button className="new-chat-btn" onClick={onNewChat}>
          <span>+</span> Medical Consultation
        </button>

        <div className="session-list">
          <p className="session-list-label">previous Medical Consultation</p>
          {sessions.length === 0 && (
            <p className="session-empty">No Medical Consultation.</p>
          )}
          {sessions.map((s) => (
            <button
              key={s.id}
              className={`session-item ${s.id === activeSessionId ? "active" : ""}`}
              onClick={() => onSelectSession(s.id)}
            >
              {s.title}
            </button>
          ))}
        </div>

        <button className="patient-chip-btn" onClick={onOpenPatientPanel}>
          <span className="patient-chip-title">Patient details</span>
          <span className="patient-chip-value">
            {age ? `${age} saal` : "Umar set karein"}
            {isPregnant ? " · Pregnant" : ""}
          </span>
        </button>

        <p className="sidebar-disclaimer">
          Sehat Sathi sirf general OTC guidance deta hai — ye ek doctor ka
          vikalp nahi hai. Serious lakshan hone par turant doctor se milein.
        </p>
      </aside>
    </>
  );
}
