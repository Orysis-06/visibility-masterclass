export default function FormNavigation({ step, onBack, onNext, submitting = false, reviewing = false }) {
  return <div className="form-navigation">{step > 0 && <button type="button" className="form-back" onClick={onBack} disabled={submitting}>← Back</button>}<button type="button" className="form-next" onClick={onNext} disabled={submitting}>{submitting ? 'Submitting…' : reviewing ? 'Submit Registration' : 'Continue →'}</button></div>;
}
