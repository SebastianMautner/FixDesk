type EmptyStateProps = {
  title?: string;
  description?: string;
};

/**
 * Renders a reusable empty state for pages or content sections.
 */
export function EmptyState({
  title = "No data found",
  description = "There are currently no records to display.",
}: EmptyStateProps) {
  return (
    <div className="record-card">
      <h2 className="record-card__title">{title}</h2>
      <p>{description}</p>
    </div>
  );
}