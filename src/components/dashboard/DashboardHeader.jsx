import { LogOut } from "lucide-react";

export default function DashboardHeader({ user, onLogout, loggingOut }) {
  return (
    <header className="dashboard-header">
      <div>
        <span className="organiser-eyebrow">ORGANISER DASHBOARD</span>
        <h1>Welcome back</h1>
      </div>
      <div className="dashboard-account">
        <span className="dashboard-account-email">{user.email}</span>
        <button
          className="organiser-button organiser-button-outline"
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
        >
          <LogOut size={16} aria-hidden="true" />
          {loggingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </header>
  );
}
