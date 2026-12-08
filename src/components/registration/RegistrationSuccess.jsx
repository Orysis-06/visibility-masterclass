import { Check, CalendarDays, Clock3 } from "lucide-react";
import { EVENT } from "../../constants/eventDetails";

export default function RegistrationSuccess({ onReset }) {
  return (
    <div className="success-screen">
      <div className="success-icon">
        <Check />
      </div>
      <p className="success-kicker">REGISTRATION CONFIRMED</p>
      <h3>THANK YOU FOR REGISTERING</h3>
      <p className="success-lead">
        We look forward to having you at The Visibility Masterclass.
      </p>
      {/* <p>
        We look forward to having you at The Visibility Masterclass.
        <br />
        <b>Your registration has been received.</b>
      </p> */}
      <div className="success-details">
        <span>
          <CalendarDays /> {EVENT.dates}
        </span>
        <span>
          <Clock3 /> {EVENT.time}
        </span>
      </div>
      <p className="meet-note">
        The Google Meet link will be sent to your email.
      </p>
      {/* <button type="button" className="button button-primary" onClick={onReset}>
        Return to Homepage
      </button> */}
    </div>
  );
}
