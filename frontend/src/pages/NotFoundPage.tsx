import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="not-found-page">
      <div className="not-found-wrapper">
        <div className="not-found-main">
          <div className="not-found-tv-stack">
            <div className="not-found-antenna">
              <div className="not-found-antenna-shadow" />
              <div className="not-found-a1" />
              <div className="not-found-a1d" />
              <div className="not-found-a2" />
              <div className="not-found-a2d" />
            </div>

            <div className="not-found-tv">
              <div className="not-found-display">
                <div className="not-found-screen">
                  <span className="not-found-code">404</span>
                </div>
              </div>
            </div>

            <div className="not-found-bottom">
              <div className="not-found-base1" />
              <div className="not-found-base2" />
              <div className="not-found-base3" />
            </div>
          </div>

          <p className="not-found-label">SIGNAL LOST</p>
        </div>

        <div className="not-found-content">
          <p className="not-found-eyebrow">FixDesk Error</p>
          <h1>Oops, this page needs repair.</h1>
          <p>
            The page you requested could not be found. It may have been moved,
            renamed, or never existed in the first place.
          </p>
          <p>
            In other words: the repair ticket for this route has gone missing.
          </p>

          <div className="actions">
            <Link className="button-link" to="/">
              Back to Dashboard
            </Link>
            <Link to="/repair-orders">Go to Repair Orders</Link>
          </div>
        </div>
      </div>
    </section>
  );
}