import { Eye } from "lucide-react";
import { formatDateTime } from "../../utils/dateFormatting";
import Pagination from "./Pagination";

export default function RegistrationsTable({
  registrations,
  loading,
  error,
  page,
  total,
  pageSize,
  onPageChange,
  onView,
  hasFilters,
  onRetry,
}) {
  return (
    <div className="registration-table-card">
      {loading ? (
        <div className="dashboard-loading-state" role="status">
          <span className="organiser-spinner" aria-hidden="true" />
          Loading registrations…
        </div>
      ) : error ? (
        <div className="dashboard-empty-state" role="alert">
          <h3>Registrations could not be loaded</h3>
          <p>{error}</p>
          <button
            className="organiser-button organiser-button-outline"
            type="button"
            onClick={onRetry}
          >
            Try again
          </button>
        </div>
      ) : registrations.length === 0 ? (
        <div className="dashboard-empty-state">
          <h3>{hasFilters ? "No matching registrations" : "No registrations yet"}</h3>
          <p>
            {hasFilters
              ? "Try changing or clearing the filters."
              : "New participant registrations will appear here."}
          </p>
        </div>
      ) : (
        <div className="registration-table-scroll">
          <table className="registration-table">
            <thead>
              <tr>
                <th scope="col">Participant</th>
                <th scope="col">Email</th>
                <th scope="col">Phone</th>
                <th scope="col">City</th>
                <th scope="col">Category</th>
                <th scope="col">Registered</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((registration) => (
                <tr key={registration.id}>
                  <td data-label="Participant">
                    <strong>{registration.full_name || "Not provided"}</strong>
                  </td>
                  <td data-label="Email">
                    <a href={`mailto:${registration.email}`}>{registration.email || "Not provided"}</a>
                  </td>
                  <td data-label="Phone">
                    {registration.phone
                      ? <a href={`tel:${registration.phone}`}>{registration.phone}</a>
                      : "Not provided"}
                  </td>
                  <td data-label="City">{registration.city || "Not provided"}</td>
                  <td data-label="Category">{registration.category || "Not provided"}</td>
                  <td data-label="Registered">{formatDateTime(registration.registered_at)}</td>
                  <td data-label="Actions">
                    <button
                      className="registration-view-button"
                      type="button"
                      onClick={() => onView(registration)}
                      aria-label={`View details for ${registration.full_name || "participant"}`}
                    >
                      <Eye size={16} aria-hidden="true" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={onPageChange}
          disabled={loading}
        />
      )}
    </div>
  );
}
