import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  disabled,
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, total);

  return (
    <nav className="registration-pagination" aria-label="Registration pages">
      <span>
        Showing <strong>{firstItem}–{lastItem}</strong> of{" "}
        <strong>{total.toLocaleString()}</strong>
      </span>
      <div>
        <button
          className="pagination-button"
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={17} aria-hidden="true" />
          Previous
        </button>
        <span className="pagination-current">Page {page} of {pageCount}</span>
        <button
          className="pagination-button"
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= pageCount}
          aria-label="Next page"
        >
          Next
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
