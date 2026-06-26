import { Link } from "react-router-dom";

import { LoadingState } from "../shared/components/LoadingState";
import { StatusBadge } from "../shared/components/StatusBadge";
import { OrderStatus } from "../shared/types";

type IconProps = {
  className?: string;
};

function UsersIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3Z" />
      <path d="M8 11c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Z" />
      <path d="M8 13c-2.67 0-5 1.34-5 3v2h10v-2c0-1.66-2.33-3-5-3Z" />
      <path d="M16 13c-.7 0-1.37.09-2 .26 1.2.72 2 1.68 2 2.74v2h5v-2c0-1.66-2.33-3-5-3Z" />
    </svg>
  );
}

function DeviceIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 2h10c1.1 0 2 .9 2 2v16c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2Zm0 3v13h10V5H7Zm4 15h2v-1h-2v1Z" />
    </svg>
  );
}

function ClipboardIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9 2h6c.55 0 1 .45 1 1v1h2c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2h2V3c0-.55.45-1 1-1Zm1 3h4V4h-4v1Zm1 12 6-6-1.4-1.4-4.6 4.6-2.1-2.1L7.5 13.5 11 17Z" />
    </svg>
  );
}

/**
 * Shows the FixDesk dashboard with navigation cards, static stats, and recent repair order preview.
 */
export function DashboardPage() {
  const isLoadingDashboard = false;

  if (isLoadingDashboard) {
    return (
      <section className="dashboard">
        <LoadingState
          title="Loading dashboard"
          description="Preparing repair shop overview data."
        />
      </section>
    );
  }

  return (
    <section className="dashboard">
      <div className="dashboard-hero">
        <div>
          <p className="eyebrow">Internal Repair Desk</p>
          <h1>FixDesk Dashboard</h1>
          <p>
            Manage customers, registered devices, and repair orders from one
            central workspace.
          </p>
        </div>

        <div className="dashboard-status">
          <span className="status-dot" />
          Scaffold online
        </div>
      </div>

      <div className="dashboard-actions">
        <Link className="dashboard-card" to="/customers">
          <span className="dashboard-card__icon">
            <UsersIcon className="dashboard-card__svg" />
          </span>

          <div>
            <h2>Customers</h2>
            <p>Store contact data and customer records.</p>
          </div>
        </Link>

        <Link className="dashboard-card" to="/devices">
          <span className="dashboard-card__icon">
            <DeviceIcon className="dashboard-card__svg" />
          </span>

          <div>
            <h2>Devices</h2>
            <p>Track phones, laptops, tablets, and other repairs.</p>
          </div>
        </Link>

        <Link className="dashboard-card" to="/repair-orders">
          <span className="dashboard-card__icon">
            <ClipboardIcon className="dashboard-card__svg" />
          </span>

          <div>
            <h2>Repair Orders</h2>
            <p>Create and monitor repair jobs by status.</p>
          </div>
        </Link>
      </div>

      <div className="dashboard-stats">
        <article>
          <span className="stat-value">2</span>
          <span className="stat-label">Customers</span>
        </article>

        <article>
          <span className="stat-value">2</span>
          <span className="stat-label">Devices</span>
        </article>

        <article>
          <span className="stat-value">2</span>
          <span className="stat-label">Open Orders</span>
        </article>

        <article>
          <span className="stat-value">0</span>
          <span className="stat-label">Completed</span>
        </article>
      </div>

      <div className="dashboard-panel">
        <div className="page-header">
          <div>
            <h2>Recent Repair Orders</h2>
            <p>Static scaffold preview, backend integration follows later.</p>
          </div>

          <Link className="button-link" to="/repair-orders">
            View all
          </Link>
        </div>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Device</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>5</td>
              <td>Anna Smith</td>
              <td>iPhone 13</td>
              <td>
                <StatusBadge status={OrderStatus.IN_REPAIR} />
              </td>
              <td>
                <Link to="/repair-orders/5">View</Link>
              </td>
            </tr>

            <tr>
              <td>6</td>
              <td>Max Meyer</td>
              <td>Dell XPS 13</td>
              <td>
                <StatusBadge status={OrderStatus.WAITING_FOR_PARTS} />
              </td>
              <td>
                <Link to="/repair-orders/6">View</Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}