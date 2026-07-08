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
          This information is essential for providing safe medical guidance, including whether 
          a medication is safe depending on age and pregnancy status
        </p>

        <label className="modal-field">
          Age (Year)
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
          I am Pregnant
        </label>

        <button className="modal-close-btn" onClick={onClose}>
          Save &amp; Close
        </button>
      </div>
    </div>
  );
}
