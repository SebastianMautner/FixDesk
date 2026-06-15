import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export function Layout() {
  return (
    <>
      <header className="app-header">
        <div className="brand">
          <img
            className="brand__logo"
            src="/fixdesk-logo.png"
            alt="FixDesk logo"
          />

          <div>
            <h1 className="brand__title">FixDesk</h1>
            <p className="brand__subtitle">Repair Shop Manager</p>
          </div>
        </div>

        <Navbar />
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}