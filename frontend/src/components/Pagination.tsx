interface PaginationProps {
  page: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
}

export function Pagination({
  page,
  totalPages,
  onPrevious,
  onNext,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="pagination">
      <button
        type="button"
        className="pagination-arrow"
        onClick={onPrevious}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        &lt;
      </button>
      <span className="pagination-label">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className="pagination-arrow"
        onClick={onNext}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        &gt;
      </button>
    </div>
  );
}
