import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getCustomers } from "../features/customers/CustomerApi";
import { getDevices } from "../features/devices/DeviceApi";
import { getOrders } from "../features/repair-orders/RepairOrderApi";
import { parseLinks } from "../shared/api/httpClient";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { StatusBadge } from "../shared/components/StatusBadge";
import { OrderStatus, type Customer, type Device, type RepairOrder } from "../shared/types";

const DASHBOARD_PAGE_SIZE = 100;

type IconProps = {
  className?: string;
};

type DashboardData = {
  customers: Customer[];
  devices: Device[];
  repairOrders: RepairOrder[];
};

type PaginatedResponse<T> = {
  data: T[];
  headers: Headers;
};

type PaginatedLoader<T> = (endpoint?: string) => Promise<PaginatedResponse<T>>;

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

function buildPagedEndpoint(resourcePath: string, page: number) {
  const offset = page * DASHBOARD_PAGE_SIZE;

  return `${resourcePath}?page=${page}&offset=${offset}&size=${DASHBOARD_PAGE_SIZE}`;
}

async function loadAllPages<T>(
  resourcePath: string,
  loadPage: PaginatedLoader<T>,
) {
  const items: T[] = [];
  const visitedEndpoints = new Set<string>();
  let endpoint: string | null = buildPagedEndpoint(resourcePath, 0);

  while (endpoint !== null && !visitedEndpoints.has(endpoint)) {
    visitedEndpoints.add(endpoint);

    const response = await loadPage(endpoint);
    items.push(...response.data);

    const links = parseLinks(response.headers.get("Link"));
    endpoint = links.next ?? null;
  }

  return items;
}

function isActiveOrder(repairOrder: RepairOrder) {
  return repairOrder.status !== OrderStatus.COMPLETED
    && repairOrder.status !== OrderStatus.CANCELLED;
}

function sortRepairOrdersByNewest(repairOrders: RepairOrder[]) {
  return [...repairOrders].sort((left, right) => {
    const rightDate = Date.parse(right.receivedAt);
    const leftDate = Date.parse(left.receivedAt);

    if (!Number.isNaN(rightDate) && !Number.isNaN(leftDate) && rightDate !== leftDate) {
      return rightDate - leftDate;
    }

    return right.id - left.id;
  });
}

/**
 * Shows the FixDesk dashboard with backend-loaded overview numbers and recent repair orders.
 */
export function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    customers: [],
    devices: [],
    repairOrders: [],
  });
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoadingDashboard(true);
      setError(null);

      const [customers, devices, repairOrders] = await Promise.all([
        loadAllPages("/customers", getCustomers),
        loadAllPages("/devices", getDevices),
        loadAllPages("/orders", getOrders),
      ]);

      setDashboardData({
        customers,
        devices,
        repairOrders,
      });
    } catch {
      setError("The dashboard data could not be loaded. Check whether the backend API is running.");
    } finally {
      setIsLoadingDashboard(false);
    }
  }, []);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local dashboard state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDashboard();
  }, [loadDashboard]);

  const sortedRepairOrders = sortRepairOrdersByNewest(dashboardData.repairOrders);
  const recentRepairOrders = sortedRepairOrders.slice(0, 5);
  const activeOrderCount = dashboardData.repairOrders.filter(isActiveOrder).length;
  const completedOrderCount = dashboardData.repairOrders.filter(
    (repairOrder) => repairOrder.status === OrderStatus.COMPLETED,
  ).length;
  const cancelledOrderCount = dashboardData.repairOrders.filter(
    (repairOrder) => repairOrder.status === OrderStatus.CANCELLED,
  ).length;

  if (isLoadingDashboard) {
    return (
      <section className="dashboard">
        <LoadingState
          title="Loading dashboard"
          description="Fetching repair shop overview data from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section className="dashboard">
        <ErrorState title="Dashboard could not be loaded" description={error} />
        <button type="button" onClick={loadDashboard}>
          Try again
        </button>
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
          Backend connected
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
          <span className="stat-value">{dashboardData.customers.length}</span>
          <span className="stat-label">Customers</span>
        </article>

        <article>
          <span className="stat-value">{dashboardData.devices.length}</span>
          <span className="stat-label">Devices</span>
        </article>

        <article>
          <span className="stat-value">{dashboardData.repairOrders.length}</span>
          <span className="stat-label">Total Orders</span>
        </article>

        <article>
          <span className="stat-value">{activeOrderCount}</span>
          <span className="stat-label">Active Orders</span>
        </article>

        <article>
          <span className="stat-value">{completedOrderCount}</span>
          <span className="stat-label">Completed</span>
        </article>

        <article>
          <span className="stat-value">{cancelledOrderCount}</span>
          <span className="stat-label">Cancelled</span>
        </article>
      </div>

      <div className="dashboard-panel">
        <div className="page-header">
          <div>
            <h2>Recent Repair Orders</h2>
            <p>Latest repair orders loaded from the backend.</p>
          </div>

          <Link className="button-link" to="/repair-orders">
            View all
          </Link>
        </div>

        {recentRepairOrders.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer ID</th>
                <th>Device ID</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {recentRepairOrders.map((repairOrder) => (
                <tr key={repairOrder.id}>
                  <td>{repairOrder.id}</td>
                  <td>{repairOrder.customerId}</td>
                  <td>{repairOrder.deviceId}</td>
                  <td>
                    <StatusBadge status={repairOrder.status} />
                  </td>
                  <td>
                    <Link to={`/repair-orders/${repairOrder.id}`}>View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty-inline">No repair orders found yet.</p>
        )}
      </div>
    </section>
  );
}
