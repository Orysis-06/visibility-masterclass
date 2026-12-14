import { CalendarDays, LogOut, Users } from "lucide-react";

const navigation = [
  // { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "registrations", label: "Registrations", Icon: Users },
];

export default function DashboardSidebar({
  activeSection,
  onNavigate,
  onLogout,
  loggingOut,
}) {
  return (
    <aside className="dashboard-sidebar">
      <a className="dashboard-brand" href="#/organiser/dashboard">
        <span className="dashboard-brand-mark" aria-hidden="true">VM</span>
        <span>
          THE VISIBILITY
          <strong>MASTERCLASS</strong>
        </span>
      </a>

      <div className="dashboard-sidebar-caption">ORGANISER WORKSPACE</div>
      {/* <nav className="dashboard-side-nav" aria-label="Dashboard sections">
        {navigation.map(({ id, label, Icon }) => (
          <button
            type="button"
            className={activeSection === id ? "active" : ""}
            key={id}
            onClick={() => onNavigate(id)}
            aria-current={activeSection === id ? "page" : undefined}
            aria-label={label}
            data-tooltip={label}
          >
            <Icon size={20} aria-hidden="true" />
          </button>
        ))}
      </nav> */}

      <div
        className="dashboard-event-chip"
        role="note"
        tabIndex={0}
        aria-label="Event dates: 16–17 December 2026. Time: 19:00–20:00 Hours"
        data-tooltip="16–17 December 2026 · 19:00–20:00 Hours"
      >
        <CalendarDays size={20} aria-hidden="true" />
        <span aria-hidden="true">
          <strong>16–17 December 2026</strong>
          19:00–20:00 Hours
        </span>
      </div>

      <button
        className="organiser-button organiser-button-outline dashboard-sidebar-logout"
        type="button"
        onClick={onLogout}
        disabled={loggingOut}
        aria-label={loggingOut ? "Signing out" : "Sign out"}
        data-tooltip="Sign out"
      >
        <LogOut size={20} aria-hidden="true" />
      </button>
    </aside>
  );
}
