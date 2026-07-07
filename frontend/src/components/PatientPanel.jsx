export default function PatientPanel({
  open,
  onClose,
  age,
  setAge,
  isPregnant,
  setIsPregnant,
}) {
  if (!open) return null;

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3>Patient Details</h3>
        <p className="modal-subtext">
          Ye jaankari safe guidance dene ke liye zaroori hai — jaise umar aur
          pregnancy ke hisaab se dawa safe hai ya nahi.
        </p>

        <label className="modal-field">
          Umar (saal)
          <input
            type="number"
            min="0"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="Jaise 28"
          />
        </label>

        <label className="modal-checkbox">
          <input
            type="checkbox"
            checked={isPregnant}
            onChange={(e) => setIsPregnant(e.target.checked)}
          />
          Main pregnant hoon
        </label>

        <button className="modal-close-btn" onClick={onClose}>
          Save &amp; Close
        </button>
      </div>
    </div>
  );
}
