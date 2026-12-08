import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { EVENT } from "../constants/eventDetails";

export default function LoginPage({ onLogin, submitting }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await onLogin(email, password);
      window.location.hash = "#/organiser/dashboard";
    } catch (loginError) {
      setError(loginError.message || "Unable to sign in. Please try again.");
    }
  };

  return (
    <main className="organiser-login-page">
      <section className="organiser-login-aside">
        <a className="organiser-brand" href="#home">
          THE VISIBILITY
          <strong>MASTERCLASS</strong>
        </a>
        <div className="organiser-login-event">
          <span className="organiser-eyebrow">ORGANISER PORTAL</span>
          <h1>{EVENT.name}</h1>
          <p className="organiser-login-tagline">{EVENT.tagline}</p>
          <div className="organiser-login-event-details">
            <span>{EVENT.dates}</span>
            <span>{EVENT.time}</span>
            <span>{EVENT.venue}</span>
          </div>
        </div>
        <p className="organiser-login-copyright">© 2026 The Visibility Masterclass</p>
      </section>

      <section className="organiser-login-panel">
        <div className="organiser-login-card">
       
          <h2>SIGN IN</h2>
          <p className="organiser-login-description">
            Sign in with your approved organiser details.
          </p>

          <form onSubmit={submit}>
            <label className="organiser-field">
              <span>Email address</span>
              <input
                autoComplete="username"
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                required
                disabled={submitting}
              />
            </label>

            <label className="organiser-field">
              <span>Password</span>
              <span className="organiser-password-control">
                <input
                  autoComplete="current-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="organiser-password-toggle"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={submitting}
                >
                  {showPassword
                    ? <EyeOff size={18} aria-hidden="true" />
                    : <Eye size={18} aria-hidden="true" />}
                </button>
              </span>
            </label>

            {error && <p className="organiser-form-error" role="alert">{error}</p>}

            <button
              className="organiser-button organiser-button-primary organiser-login-submit"
              type="submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="organiser-spinner organiser-spinner-small" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                <>
                  <ShieldCheck size={18} aria-hidden="true" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="organiser-login-footnote">
            <ShieldCheck size={15} aria-hidden="true" />
            Access is limited to authorised organisers.
          </p>
          {/* <a className="organiser-back-link" href="#home">Return to public website</a> */}
        </div>
      </section>
    </main>
  );
}
