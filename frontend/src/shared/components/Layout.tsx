import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export function Layout() {
  return (
    <>
      <header>
        <h1>Repair Shop Manager</h1>
        <Navbar />
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}