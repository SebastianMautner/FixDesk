type LoadingStateProps = {
  title?: string;
  description?: string;
};

/**
 * Renders a reusable loading state for pages or content sections.
 */
export function LoadingState({
  title = "Loading...",
  description = "Please wait while the data is being loaded.",
}: LoadingStateProps) {
  return (
    <div className="record-card loading-state" role="status" aria-live="polite">
      <div className="record-card__body loading-state__body">
        <div className="loading-state__gearbox" aria-hidden="true">
          <div className="loading-state__overlay" />

          <div className="loading-state__gear loading-state__gear--large loading-state__gear--one">
            <div className="loading-state__gear-inner">
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
            </div>
          </div>

          <div className="loading-state__gear loading-state__gear--two">
            <div className="loading-state__gear-inner">
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
            </div>
          </div>

          <div className="loading-state__gear loading-state__gear--three">
            <div className="loading-state__gear-inner">
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
            </div>
          </div>

          <div className="loading-state__gear loading-state__gear--four">
            <div className="loading-state__gear-inner">
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
              <div className="loading-state__bar" />
            </div>
          </div>
        </div>

        <div>
          <h2 className="record-card__title">{title}</h2>
          <p>{description}</p>
        </div>
      </div>
    </div>
  );
}