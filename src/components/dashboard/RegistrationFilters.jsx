import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  attendanceOptions,
  participantCategories,
} from "../../constants/formOptions";

const EMPTY_FILTERS = {
  search: "",
  category: "",
  city: "",
  attendance: "",
  dateFrom: "",
  dateTo: "",
  sort: "newest",
};

export default function RegistrationFilters({ filters, onApply, loading }) {
  const [draft, setDraft] = useState(filters);
  const [dateError, setDateError] = useState("");

  const update = (field, value) =>
    setDraft((current) => ({ ...current, [field]: value }));

  const submit = (event) => {
    event.preventDefault();
    if (draft.dateFrom && draft.dateTo && draft.dateFrom > draft.dateTo) {
      setDateError("The start date must be on or before the end date.");
      return;
    }
    setDateError("");
    onApply(draft);
  };

  const clear = () => {
    setDateError("");
    setDraft(EMPTY_FILTERS);
    onApply(EMPTY_FILTERS);
  };

  return (
    <form className="registration-filters" onSubmit={submit}>
      <div className="registration-search">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search by participant name, email or phone"
          placeholder="Search name, email or phone"
          value={draft.search}
          onChange={(event) => update("search", event.target.value)}
        />
      </div>

      <div className="registration-filter-grid">
        <label className="organiser-field">
          <span>Category</span>
          <select
            value={draft.category}
            onChange={(event) => update("category", event.target.value)}
          >
            <option value="">All categories</option>
            {participantCategories.map((category) => (
              <option value={category} key={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="organiser-field">
          <span>City</span>
          <input
            type="search"
            value={draft.city}
            onChange={(event) => update("city", event.target.value)}
            placeholder="Any city"
          />
        </label>

        <label className="organiser-field">
          <span>Attendance</span>
          <select
            value={draft.attendance}
            onChange={(event) => update("attendance", event.target.value)}
          >
            <option value="">All preferences</option>
            {attendanceOptions.map((preference) => (
              <option value={preference} key={preference}>{preference}</option>
            ))}
          </select>
        </label>

        <label className="organiser-field">
          <span>From date</span>
          <input
            type="date"
            value={draft.dateFrom}
            onChange={(event) => update("dateFrom", event.target.value)}
          />
        </label>

        <label className="organiser-field">
          <span>To date</span>
          <input
            type="date"
            value={draft.dateTo}
            onChange={(event) => update("dateTo", event.target.value)}
          />
        </label>

        <label className="organiser-field">
          <span>Sort by</span>
          <select
            value={draft.sort}
            onChange={(event) => update("sort", event.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>

      {dateError && <p className="organiser-form-error" role="alert">{dateError}</p>}

      <div className="registration-filter-actions">
        <button
          className="organiser-button organiser-button-primary"
          type="submit"
          disabled={loading}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          Apply filters
        </button>
        <button
          className="organiser-button organiser-button-text"
          type="button"
          onClick={clear}
          disabled={loading}
        >
          <X size={16} aria-hidden="true" />
          Clear
        </button>
      </div>
    </form>
  );
}
