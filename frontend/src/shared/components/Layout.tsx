import { Link, Outlet } from "react-router-dom";

import { Navbar } from "./Navbar";
import { ThemeModeToggle } from "./ThemeModeToggle";

/**
 * Provides the shared FixDesk application shell with the technical header,
 * primary navigation, theme control, routed page content, and legal footer.
 */
export function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__brand-zone">
            <div className="brand" aria-label="FixDesk Repair Shop Manager">
              <img
                className="brand__logo"
                src="/fixdesk-logo.svg"
                alt="FixDesk logo"
              />

              <div className="brand__copy">
                <h1 className="brand__title">FixDesk</h1>
                <p className="brand__subtitle">Repair Shop Manager</p>
              </div>
            </div>

            <Navbar />
          </div>

          <div className="app-header__tools" aria-label="Display controls">
            <ThemeModeToggle />
          </div>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="app-footer" aria-label="Legal footer">
        <p className="app-footer__system-line">
          © 2026 FixDesk Repair Systems | CORE_v2.4.0
        </p>

        <nav className="app-footer__links" aria-label="Legal navigation">
          <Link to="/impressum">Impressum</Link>
          <Link to="/datenschutz">Datenschutz</Link>
        </nav>
      </footer>
    </div>
  );
}
