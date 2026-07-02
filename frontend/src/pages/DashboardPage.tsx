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
const BACKEND_PING_INTERVAL_MS = 15_000;
const BACKEND_PING_ENDPOINT = "/orders?page=0&offset=0&size=1";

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

type BackendConnectionState = "checking" | "online" | "offline";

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
      <path d="M5 4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2v16c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2V4Zm2 1v12h10V5H7Zm4 15h2v-1h-2v1Z" />
      <path d="M2 7h2v9H2V7Zm18 0h2v9h-2V7Z" />
    </svg>
  );
}

function RepairIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M22 19.6 13.5 11a6.5 6.5 0 0 0-8-8l4.1 4.1-2.8 2.8L2.7 5.8a6.5 6.5 0 0 0 8 8l8.6 8.5c.4.4 1 .4 1.4 0l1.3-1.3c.4-.4.4-1 0-1.4Z" />
    </svg>
  );
}

function buildPagedEndpoint(resourcePath: string, page: number) {
  const offset = page * DASHBOARD_PAGE_SIZE;

  return `${resourcePath}?page=${page}&offset=${offset}&size=${DASHBOARD_PAGE_SIZE}`;
}

function getElapsedMilliseconds(startedAt: number) {
  return Math.max(1, Math.round(performance.now() - startedAt));
}

function getBackendStatusText(connectionState: BackendConnectionState) {
  if (connectionState === "online") return "Backend connected";
  if (connectionState === "offline") return "Backend offline";

  return "Checking backend";
}

function getCoreTemperatureText(connectionState: BackendConnectionState) {
  if (connectionState === "online") return "CORE_TEMP: NORMAL";
  if (connectionState === "offline") return "CORE_TEMP: UNKNOWN";

  return "CORE_TEMP: CHECKING";
}

function getSystemStateText(connectionState: BackendConnectionState) {
  if (connectionState === "online") return "System Operational";
  if (connectionState === "offline") return "Backend Offline";

  return "Checking Signal";
}

function formatLatency(latencyMs: number | null) {
  return latencyMs === null ? "N/A" : `${latencyMs}ms`;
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

async function measureBackendPing() {
  const startedAt = performance.now();
  await getOrders(BACKEND_PING_ENDPOINT);

  return getElapsedMilliseconds(startedAt);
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
 * Shows the FixDesk dashboard with backend-loaded overview numbers, recent repair
 * orders, and a small HTTP latency check for the backend connection.
 */
export function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    customers: [],
    devices: [],
    repairOrders: [],
  });
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendConnectionState, setBackendConnectionState] = useState<BackendConnectionState>("checking");
  const [backendLatencyMs, setBackendLatencyMs] = useState<number | null>(null);

  const pingBackend = useCallback(async () => {
    try {
      const latencyMs = await measureBackendPing();

      setBackendLatencyMs(latencyMs);
      setBackendConnectionState("online");
    } catch {
      setBackendLatencyMs(null);
      setBackendConnectionState("offline");
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const startedAt = performance.now();

      setIsLoadingDashboard(true);
      setError(null);
      setBackendConnectionState("checking");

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
      setBackendLatencyMs(getElapsedMilliseconds(startedAt));
      setBackendConnectionState("online");
    } catch {
      setBackendLatencyMs(null);
      setBackendConnectionState("offline");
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

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void pingBackend();
    }, BACKEND_PING_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [pingBackend]);

  const sortedRepairOrders = sortRepairOrdersByNewest(dashboardData.repairOrders);
  const recentRepairOrders = sortedRepairOrders.slice(0, 5);
  const activeOrderCount = dashboardData.repairOrders.filter(isActiveOrder).length;
  const completedOrderCount = dashboardData.repairOrders.filter(
    (repairOrder) => repairOrder.status === OrderStatus.COMPLETED,
  ).length;
  const cancelledOrderCount = dashboardData.repairOrders.filter(
    (repairOrder) => repairOrder.status === OrderStatus.CANCELLED,
  ).length;
  const backendStatusText = getBackendStatusText(backendConnectionState);
  const diagnosticsStateClassName = `dashboard-diagnostics dashboard-diagnostics--${backendConnectionState}`;
  const statusClassName = `dashboard-status dashboard-status--${backendConnectionState}`;

  if (isLoadingDashboard) {
    return (
      <section className="dashboard dashboard--state">
        <LoadingState
          title="Loading dashboard"
          description="Fetching repair shop overview data from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section className="dashboard dashboard--state">
        <ErrorState title="Dashboard could not be loaded" description={error} />
        <button type="button" onClick={loadDashboard}>
          Try again
        </button>
      </section>
    );
  }

  return (
    <section className="dashboard dashboard-shell" aria-labelledby="dashboard-title">
      <div className="dashboard-hero">
        <div className="dashboard-hero__copy">
          <p className="eyebrow">Internal Repair Desk</p>
          <h1 id="dashboard-title">FixDesk Dashboard</h1>
          <p>
            Manage customers, registered devices, and repair orders from one central workspace.
            Monitor diagnostic telemetry in real-time.
          </p>
        </div>

        <div className={statusClassName}>
          <span className="status-dot" aria-hidden="true" />
          {backendStatusText}
        </div>
      </div>

      <div className={diagnosticsStateClassName} aria-label="System diagnostics">
        <div className="dashboard-diagnostics__overlay">
          <div className="dashboard-diagnostics__topline">
            <span className="dashboard-diagnostics__tag">System Diagnostics</span>
            <span>{getCoreTemperatureText(backendConnectionState)}</span>
          </div>

          <strong>{getSystemStateText(backendConnectionState)}</strong>

          <div className="dashboard-diagnostics__bottomline">
            <span>v2.4.0-stable</span>
            <span>LATENCY: {formatLatency(backendLatencyMs)}</span>
          </div>
        </div>
      </div>

      <div className="dashboard-actions" aria-label="Primary repair desk areas">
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
            <RepairIcon className="dashboard-card__svg" />
          </span>

          <div>
            <h2>Repair Orders</h2>
            <p>Create and monitor repair jobs by status.</p>
          </div>
        </Link>
      </div>

      <div className="dashboard-stats" aria-label="Repair shop statistics">
        <article className="dashboard-stat-card dashboard-stat-card--neutral">
          <span className="stat-value">{dashboardData.customers.length}</span>
          <span className="stat-label">Customers</span>
        </article>

        <article className="dashboard-stat-card dashboard-stat-card--neutral">
          <span className="stat-value">{dashboardData.devices.length}</span>
          <span className="stat-label">Devices</span>
        </article>

        <article className="dashboard-stat-card dashboard-stat-card--neutral">
          <span className="stat-value">{dashboardData.repairOrders.length}</span>
          <span className="stat-label">Total Orders</span>
        </article>

        <article className="dashboard-stat-card dashboard-stat-card--active">
          <span className="stat-value">{activeOrderCount}</span>
          <span className="stat-label">Active Orders</span>
        </article>

        <article className="dashboard-stat-card dashboard-stat-card--completed">
          <span className="stat-value">{completedOrderCount}</span>
          <span className="stat-label">Completed</span>
        </article>

        <article className="dashboard-stat-card dashboard-stat-card--cancelled">
          <span className="stat-value">{cancelledOrderCount}</span>
          <span className="stat-label">Cancelled</span>
        </article>
      </div>

      <div className="dashboard-panel">
        <div className="page-header dashboard-panel__header">
          <div>
            <h2>Recent Repair Orders</h2>
            <p>Latest repair orders loaded from the backend.</p>
          </div>

          <Link className="button-link" to="/repair-orders">
            View all
          </Link>
        </div>

        {recentRepairOrders.length > 0 ? (
          <div className="table-scroll">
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
          </div>
        ) : (
          <p className="empty-inline">No repair orders found yet.</p>
        )}
      </div>
    </section>
  );
}
