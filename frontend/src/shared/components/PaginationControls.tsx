import { type FormEvent, useMemo } from "react";

type PageItem = number | "ellipsis-left" | "ellipsis-right";

type PaginationControlsProps = {
  ariaLabel: string;
  currentPage: number;
  totalPages: number;
  isLoading: boolean;
  inputId: string;
  onPageChange: (page: number) => void;
};

function clampPage(page: number, totalPages: number) {
  return Math.min(Math.max(page, 0), Math.max(totalPages - 1, 0));
}

function buildPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }

  const pages = new Set<number>([0, totalPages - 1]);

  for (let page = currentPage - 1; page <= currentPage + 1; page += 1) {
    if (page > 0 && page < totalPages - 1) {
      pages.add(page);
    }
  }

  if (currentPage <= 2) {
    pages.add(1);
    pages.add(2);
    pages.add(3);
  }

  if (currentPage >= totalPages - 3) {
    pages.add(totalPages - 4);
    pages.add(totalPages - 3);
    pages.add(totalPages - 2);
  }

  const sortedPages = [...pages]
    .filter((page) => page >= 0 && page < totalPages)
    .sort((left, right) => left - right);

  const items: PageItem[] = [];

  for (const page of sortedPages) {
    const previousItem = items.at(-1);

    if (typeof previousItem === "number" && page - previousItem > 1) {
      items.push(
        page - previousItem === 2
          ? previousItem + 1
          : items.length === 1
            ? "ellipsis-left"
            : "ellipsis-right",
      );
    }

    items.push(page);
  }

  return items;
}

/**
 * Renders numbered pagination controls with first/previous/next/last navigation.
 */
export function PaginationControls({
  ariaLabel,
  currentPage,
  totalPages,
  isLoading,
  inputId,
  onPageChange,
}: PaginationControlsProps) {
  const safeTotalPages = Math.max(totalPages, 1);
  const safeCurrentPage = clampPage(currentPage, safeTotalPages);
  const pageItems = useMemo(
    () => buildPageItems(safeCurrentPage, safeTotalPages),
    [safeCurrentPage, safeTotalPages],
  );

  function handleJump(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const requestedPage = Number(formData.get("page"));

    if (!Number.isInteger(requestedPage) || requestedPage < 1) {
      event.currentTarget.reset();
      return;
    }

    onPageChange(clampPage(requestedPage - 1, safeTotalPages));
  }

  return (
    <nav className="pagination-controls" aria-label={ariaLabel}>
      <button
        className="button-link pagination-controls__button"
        type="button"
        onClick={() => onPageChange(0)}
        disabled={safeCurrentPage === 0 || isLoading}
      >
        First
      </button>

      <button
        className="button-link pagination-controls__button"
        type="button"
        onClick={() => onPageChange(safeCurrentPage - 1)}
        disabled={safeCurrentPage === 0 || isLoading}
      >
        Previous
      </button>

      <div className="pagination-controls__pages" aria-label="Page numbers">
        {pageItems.map((item) => {
          if (typeof item !== "number") {
            return (
              <span className="pagination-controls__ellipsis" key={item} aria-hidden="true">
                ...
              </span>
            );
          }

          const isCurrent = item === safeCurrentPage;

          return (
            <button
              className="button-link pagination-controls__page-button"
              type="button"
              key={item}
              onClick={() => onPageChange(item)}
              disabled={isLoading || isCurrent}
              aria-current={isCurrent ? "page" : undefined}
            >
              {item + 1}
            </button>
          );
        })}
      </div>

      <span className="pagination-controls__label">
        Page {safeCurrentPage + 1} of {safeTotalPages}
      </span>

      <form className="pagination-controls__jump" onSubmit={handleJump}>
        <label htmlFor={inputId}>Go to page</label>
        <input
          id={inputId}
          name="page"
          min="1"
          max={safeTotalPages}
          type="number"
          defaultValue={safeCurrentPage + 1}
          key={`${inputId}-${safeCurrentPage}`}
          disabled={isLoading}
        />
        <button
          className="button-link pagination-controls__button pagination-controls__button--compact"
          type="submit"
          disabled={isLoading}
        >
          Go
        </button>
      </form>

      <button
        className="button-link pagination-controls__button"
        type="button"
        onClick={() => onPageChange(safeCurrentPage + 1)}
        disabled={safeCurrentPage >= safeTotalPages - 1 || isLoading}
      >
        Next
      </button>

      <button
        className="button-link pagination-controls__button"
        type="button"
        onClick={() => onPageChange(safeTotalPages - 1)}
        disabled={safeCurrentPage >= safeTotalPages - 1 || isLoading}
      >
        Last
      </button>
    </nav>
  );
}
