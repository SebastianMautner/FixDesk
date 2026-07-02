import { NavLink, type NavLinkRenderProps } from "react-router-dom";

/**
 * Primary FixDesk navigation.
 * Uses React Router active states so the current workspace is highlighted in
 * the technical top navigation shell.
 */
export function Navbar() {
  const navigationItems = [
    {
      label: "Dashboard",
      to: "/",
      end: true,
    },
    {
      label: "Customers",
      to: "/customers",
    },
    {
      label: "Devices",
      to: "/devices",
    },
    {
      label: "Repair Orders",
      to: "/repair-orders",
    },
  ];

  function getNavLinkClassName({ isActive }: NavLinkRenderProps) {
    return isActive ? "nav-link nav-link--active" : "nav-link";
  }

  return (
    <nav className="primary-nav" aria-label="Main navigation">
      {navigationItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={getNavLinkClassName}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}