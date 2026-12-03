export default function ChoiceGroup({ label, name, options, value, onChange, type = 'radio', error }) {
  const isChecked = (option) => type === 'checkbox' ? value?.includes(option) : value === option;
  return (
    <fieldset className="choice-field">
      <legend>{label}</legend>
      <div className="choice-grid">
        {options.map((option) => (
          <label className={`choice ${isChecked(option) ? 'selected' : ''}`} key={option}>
            <input type={type} name={name} value={option} checked={isChecked(option)} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      {error && <small className="field-error">{error}</small>}
    </fieldset>
  );
}
