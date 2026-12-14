import { useEffect } from "react";
import { X } from "lucide-react";
import { formatDateTime } from "../../utils/dateFormatting";

function display(value) {
  if (Array.isArray(value)) return value.length ? value.join(", ") : "Not provided";
  if (value === null || value === undefined || value === "") return "Not provided";
  return String(value);
}

export default function RegistrationDetailsDialog({ registration, onClose }) {
  useEffect(() => {
    if (!registration) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [registration, onClose]);

  if (!registration) return null;

  const details = [
    ["Email address", registration.email],
    ["Phone number", registration.phone],
    ["City", registration.city],
    ["Participant category", registration.category],
    ["Organisation", registration.organisation],
    ["Social media account", registration.social_account],
    ["Platforms", registration.platforms],
    ["Main visibility challenge", registration.challenge],
    ["Topics of interest", registration.topics],
    ["Desired achievement", registration.achievement],
    ["Attendance preference", registration.attendance],
    ["Referral source", registration.referral],
    ["Future training interest", registration.future_training],
    ["Registered", formatDateTime(registration.registered_at)],
  ];

  return (
    <div
      className="registration-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="registration-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="registration-details-title"
        tabIndex={0}
      >
        <header className="registration-dialog-header">
          <div>
            <span className="organiser-eyebrow">PARTICIPANT DETAILS</span>
            <h2 id="registration-details-title">
              {registration.full_name || "Participant"}
            </h2>
            {/* <span className="registration-id">Registration ID: {registration.id}</span> */}
          </div>
          <button
            className="dialog-close-button"
            type="button"
            onClick={onClose}
            aria-label="Close participant details"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <dl className="registration-details-grid">
          {details.map(([label, value]) => (
            <div className="registration-detail" key={label}>
              <dt>{label}</dt>
              <dd>{display(value)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
