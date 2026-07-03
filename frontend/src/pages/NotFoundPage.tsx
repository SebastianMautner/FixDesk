import { Link, isRouteErrorResponse, useLocation, useRouteError } from "react-router-dom";

function getErrorLabel(error: unknown) {
  if (isRouteErrorResponse(error)) {
    return `${error.status}_${error.statusText || "ROUTE_UNAVAILABLE"}`.toUpperCase();
  }

  return "404_ROUTE_UNAVAILABLE";
}

function getTimestamp() {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

/**
 * Route fallback screen for unknown FixDesk paths.
 * Presents the missing route as a technical system error while keeping the
 * same brutalist archive styling used by the rest of the application.
 */
export function NotFoundPage() {
  const location = useLocation();
  const error = useRouteError();
  const errorLabel = getErrorLabel(error);
  const timestamp = getTimestamp();

  return (
    <section className="system-error-page" aria-labelledby="system-error-title">
      <div className="system-error-page__scanlines" aria-hidden="true" />

      <div className="system-error-page__content">
        <p className="system-error-page__module">System.Module.Error.Init</p>

        <h1 id="system-error-title" className="system-error-page__title">
          System Error
          <span>Route Not Found</span>
        </h1>

        <div className="system-error-page__code-block" aria-label="Error code 404">
          <span className="system-error-page__code">404</span>
          <span className="system-error-page__failure-tag">Critical_Failure</span>
        </div>

        <div className="system-error-page__metadata" aria-label="Error metadata">
          <div className="system-error-page__metadata-row">
            <span>Errorcode:</span>
            <strong>0x{errorLabel}</strong>
          </div>

          <div className="system-error-page__metadata-row">
            <span>Kernel status:</span>
            <strong className="system-error-page__status-danger">Disconnected</strong>
          </div>

          <div className="system-error-page__metadata-row">
            <span>Requested route:</span>
            <strong>{location.pathname}</strong>
          </div>

          <div className="system-error-page__metadata-row">
            <span>Timestamp:</span>
            <strong>{timestamp}</strong>
          </div>
        </div>

        <div className="system-error-page__actions">
          <Link className="button-link system-error-page__primary-action" to="/">
            Back_To_Dashboard
          </Link>

          <Link className="button-link system-error-page__secondary-action" to="/repair-orders">
            Repair_Order_Queue
          </Link>
        </div>
      </div>
    </section>
  );
}
