export default function FormNavigation({
  step,
  onBack,
  onNext,
  submitting = false,
}) {
  const isFinalStep = step === 3;

  return (
    <div className="form-navigation">
      {step > 0 && (
        <button
          type="button"
          className="form-back"
          onClick={onBack}
          disabled={submitting}
        >
          ← Back
        </button>
      )}
      <button
        type="button"
        className="form-next"
        onClick={onNext}
        disabled={submitting}
        aria-label={submitting ? "Submitting registration" : undefined}
      >
        {submitting ? (
          <>
            <span className="form-next-label" aria-hidden="true">Submit</span>
            <span className="form-spinner" aria-hidden="true" />
          </>
        ) : isFinalStep ? "Submit" : "Continue →"}
      </button>
    </div>
  );
}
