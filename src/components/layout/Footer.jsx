import { ArrowUp } from "lucide-react";
import { EVENT } from "../../constants/eventDetails";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-brand">THE VISIBILITY MASTERCLASS</p>
          <p className="footer-tagline">{EVENT.tagline}</p>
        </div>
        <div>
          <b>{EVENT.dates}</b>
          <p>
            {EVENT.time}
            <br />
            Online via Google Meet
            <br />
            Registration: {EVENT.fee}
          </p>
        </div>
        <div>
          <b>Sponsored by</b> <p>iBrand Innovation | Brand Strategist</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <div className="footer-credit">
          <span className="footer-credit-label">DESIGNED & DEVELOPED BY</span>
          <strong>
            ORYSIS<span className="footer-credit-dot">.</span>
          </strong>
        </div>
        <p className="footer-copyright">© 2026 The Visibility Masterclass</p>
        {/* <a className="organiser-login-link" href="#/organiser/login">
          Organiser login
        </a> */}
        <a className="back-top" href="#home" aria-label="Back to top">
          <ArrowUp />
        </a>
      </div>
    </footer>
  );
}
