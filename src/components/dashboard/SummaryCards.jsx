import { CalendarDays, Clock3, Users, UserRoundCheck } from "lucide-react";

function SummaryCard({ label, value, note, Icon, loading }) {
  return (
    <article className="dashboard-summary-card">
      <div className="dashboard-summary-icon">
        <Icon size={20} aria-hidden="true" />
      </div>
      <p>{label}</p>
      <strong>{loading ? "—" : value}</strong>
      <span>{loading ? "Loading…" : note}</span>
    </article>
  );
}

export default function SummaryCards({ summary, loading }) {
  const total = summary?.total ?? 0;
  const attendanceNote = summary?.attendance?.length
    ? summary.attendance.map(({ preference, count }) => `${count} ${preference}`).join(" · ")
    : "By attendance preference";

  return (
    <div className="dashboard-summary-grid">
      <SummaryCard
        label="Total registrations"
        value={total.toLocaleString()}
        note="All participant registrations"
        Icon={Users}
        loading={loading}
      />
      <SummaryCard
        label="Received today"
        value={(summary?.today ?? 0).toLocaleString()}
        note="Since midnight, event time"
        Icon={CalendarDays}
        loading={loading}
      />
      <SummaryCard
        label="Last seven days"
        value={(summary?.lastSevenDays ?? 0).toLocaleString()}
        note="Rolling seven-day period"
        Icon={Clock3}
        loading={loading}
      />
      <SummaryCard
        label="Attendance preferences"
        value={total.toLocaleString()}
        note={attendanceNote}
        Icon={UserRoundCheck}
        loading={loading}
      />
    </div>
  );
}
