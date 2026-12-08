import { CalendarDays, LayoutDashboard, Users } from "lucide-react";

const navigation = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "registrations", label: "Registrations", Icon: Users },
];

export default function DashboardSidebar({ activeSection, onNavigate }) {
  return (
    <aside className="dashboard-sidebar">
      <a className="dashboard-brand" href="#/organiser/dashboard">
        <span className="dashboard-brand-mark">VM</span>
        <span>
          THE VISIBILITY
          <strong>MASTERCLASS</strong>
        </span>
      </a>

      <div className="dashboard-sidebar-caption">ORGANISER WORKSPACE</div>
      <nav className="dashboard-side-nav" aria-label="Dashboard sections">
        {navigation.map(({ id, label, Icon }) => (
          <button
            type="button"
            className={activeSection === id ? "active" : ""}
            key={id}
            onClick={() => onNavigate(id)}
            aria-current={activeSection === id ? "page" : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      <div className="dashboard-event-chip">
        <CalendarDays size={18} aria-hidden="true" />
        <span>
          <strong>16–17 December 2026</strong>
          19:00–20:00 Hours
        </span>
      </div>
    </aside>
  );
}
