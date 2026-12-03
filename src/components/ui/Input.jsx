export default function Input({ label, name, required, error, ...props }) {
  return (
    <label className="field">
      <span className="field-label">{label}{required ? <b aria-label="required"> *</b> : <em> Optional</em>}</span>
      <input name={name} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} {...props} />
      {error && <small className="field-error" id={`${name}-error`}>{error}</small>}
    </label>
  );
}
