import { NavLink } from "react-router-dom";

export function Navbar() {
  return (
    <nav aria-label="Main navigation">
      <NavLink to="/">Dashboard</NavLink>
      <NavLink to="/customers">Customers</NavLink>
      <NavLink to="/devices">Devices</NavLink>
      <NavLink to="/repair-orders">Repair Orders</NavLink>
    </nav>
  );
}