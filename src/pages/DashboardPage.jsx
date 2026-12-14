import { useState } from "react";
import { Download } from "lucide-react";
// import { Download, RefreshCw } from "lucide-react";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardSidebar from "../components/dashboard/DashboardSidebar";
import RegistrationDetailsDialog from "../components/dashboard/RegistrationDetailsDialog";
import RegistrationFilters from "../components/dashboard/RegistrationFilters";
import RegistrationsTable from "../components/dashboard/RegistrationsTable";
// import SummaryCards from "../components/dashboard/SummaryCards";
// import { EVENT } from "../constants/eventDetails";
import {
  REGISTRATIONS_PAGE_SIZE,
  // useDashboardSummary,
  useRegistrations,
} from "../hooks/useRegistrations";
import {
  fetchRegistrationsForExport,
} from "../services/dashboardService";
import { downloadRegistrationsCsv } from "../utils/csvExport";

const INITIAL_FILTERS = {
  search: "",
  category: "",
  city: "",
  attendance: "",
  dateFrom: "",
  dateTo: "",
  sort: "newest",
};

function hasActiveFilters(filters) {
  return Boolean(
    filters.search ||
      filters.category ||
      filters.city ||
      filters.attendance ||
      filters.dateFrom ||
      filters.dateTo,
  );
}

export default function DashboardPage({ onLogout }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [activeSection, setActiveSection] = useState("registrations");
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  // const summary = useDashboardSummary();
  const registrations = useRegistrations(filters, page);

  const applyFilters = (nextFilters) => {
    setFilters({ ...nextFilters });
    setPage(1);
  };

  const navigateTo = (section) => {
    setActiveSection(section);
    document.getElementById(`dashboard-${section}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // const refreshDashboard = () => {
  //   summary.reload();
  //   registrations.reload();
  // };

  const exportCsv = async () => {
    setExporting(true);
    setExportMessage("");
    try {
      const records = await fetchRegistrationsForExport(filters);
      if (!records.length) {
        setExportMessage("There are no registrations matching these filters.");
        return;
      }
      downloadRegistrationsCsv(records);
      setExportMessage(`Exported ${records.length.toLocaleString()} registrations.`);
    } catch (error) {
      setExportMessage(error.message || "The CSV export could not be created.");
    } finally {
      setExporting(false);
    }
  };

  const logout = async () => {
    setLoggingOut(true);
    setLogoutError("");
    try {
      await onLogout();
      window.location.hash = "#/organiser/login";
    } catch (error) {
      setLogoutError(error.message || "Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="dashboard-app">
      <DashboardSidebar
        activeSection={activeSection}
        onNavigate={navigateTo}
        onLogout={logout}
        loggingOut={loggingOut}
      />
      <main className="dashboard-main">
        <DashboardHeader />
        {logoutError && <p className="dashboard-alert" role="alert">{logoutError}</p>}

        {/* <section className="dashboard-event-banner" id="dashboard-overview">
          <div>
            <span className="organiser-eyebrow">EVENT OVERVIEW</span>
            <h2>{EVENT.name}</h2>
            <p>{EVENT.tagline}</p>
          </div>
          <div className="dashboard-event-meta">
            <span>{EVENT.dates}</span>
            <span>{EVENT.time}</span>
            <span>{EVENT.venue}</span>
          </div>
        </section> */}

        {/* <section className="dashboard-section" aria-labelledby="summary-title">
          <div className="dashboard-section-heading">
            <div>
              <span className="organiser-eyebrow">AT A GLANCE</span>
              <h2 id="summary-title">Registration summary</h2>
            </div>
            <button
              className="organiser-button organiser-button-outline"
              type="button"
              onClick={refreshDashboard}
              disabled={summary.loading || registrations.loading}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Refresh
            </button>
          </div>
          {summary.error && (
            <div className="dashboard-alert" role="alert">
              <span>{summary.error}</span>
              <button type="button" onClick={summary.reload}>Retry totals</button>
            </div>
          )}
          <SummaryCards
            summary={summary.summary}
            loading={summary.loading || Boolean(summary.error)}
          />
        </section> */}

        <section
          className="dashboard-section dashboard-registrations-section"
          id="dashboard-registrations"
          aria-labelledby="registrations-title"
        >
          <div className="dashboard-section-heading">
            <div>
              <span className="organiser-eyebrow">PARTICIPANT RECORDS</span>
              <h2 id="registrations-title">Registrations</h2>
              <p>Search, review and export participant information.</p>
            </div>
            {/* <button
              className="organiser-button organiser-button-primary"
              type="button"
              onClick={exportCsv}
              disabled={exporting || registrations.total === 0}
            >
              {exporting
                ? <span className="organiser-spinner organiser-spinner-small" aria-hidden="true" />
                : <Download size={16} aria-hidden="true" />}
              {exporting ? "Preparing CSV…" : "Export CSV"}
            </button> */}
          </div>

          {exportMessage && (
            <p className="dashboard-export-message" role="status">{exportMessage}</p>
          )}

          <RegistrationFilters
            filters={filters}
            onApply={applyFilters}
            loading={registrations.loading}
          />

          <RegistrationsTable
            registrations={registrations.registrations}
            loading={registrations.loading}
            error={registrations.error}
            page={page}
            total={registrations.total}
            pageSize={REGISTRATIONS_PAGE_SIZE}
            onPageChange={setPage}
            onView={setSelectedRegistration}
            hasFilters={hasActiveFilters(filters)}
            onRetry={registrations.reload}
          />
        </section>
      </main>

      <RegistrationDetailsDialog
        registration={selectedRegistration}
        onClose={() => setSelectedRegistration(null)}
      />
    </div>
  );
}
