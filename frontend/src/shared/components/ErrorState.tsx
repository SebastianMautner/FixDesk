type ErrorStateProps = {
  title?: string;
  description?: string;
};

/**
 * Renders a reusable error state for pages or content sections.
 */
export function ErrorState({
  title = "Something went wrong",
  description = "The requested data could not be loaded. Please try again later.",
}: ErrorStateProps) {
  return (
    <div className="record-card" role="alert">
      <h2 className="record-card__title">{title}</h2>
      <p>{description}</p>
    </div>
  );
}