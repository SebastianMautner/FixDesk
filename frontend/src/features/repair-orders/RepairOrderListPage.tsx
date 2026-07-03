import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { StatusBadge } from "../../shared/components/StatusBadge";
import {
  downloadTableExport,
  type ExportFileFormat,
} from "../../shared/utils/tableExport.ts";
import { OrderStatus, type RepairOrder } from "../../shared/types";
import { getOrders } from "./RepairOrderApi";
import { parseLinks } from "../../shared/api/httpClient.tsx";

const PAGE_SIZE = 20;
const EXPORT_PAGE_SIZE = 100;
const MAX_EXPORT_PAGES = 100;
const STATUS_COUNT_PAGE_SIZE = 1000;

type RepairOrderPagination = {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
};

type RepairOrderStatusCard = {
  status: OrderStatus;
  label: string;
  className: string;
};

const repairOrderStatusCards: RepairOrderStatusCard[] = [
  {
    status: OrderStatus.RECEIVED,
    label: "Received",
    className: "repair-status-card--received",
  },
  {
    status: OrderStatus.IN_REPAIR,
    label: "In Repair",
    className: "repair-status-card--in-repair",
  },
  {
    status: OrderStatus.WAITING_FOR_PARTS,
    label: "Waiting Parts",
    className: "repair-status-card--waiting-for-parts",
  },
  {
    status: OrderStatus.COMPLETED,
    label: "Completed",
    className: "repair-status-card--completed",
  },
  {
    status: OrderStatus.CANCELLED,
    label: "Cancelled",
    className: "repair-status-card--cancelled",
  },
];

function buildRepairOrdersEndpoint(
  page: number,
  searchQuery: string,
  statusFilter: string,
  pageSize = PAGE_SIZE,
) {
  const offset = page * pageSize;
  const params = new URLSearchParams({
    page: String(page),
    offset: String(offset),
    size: String(pageSize),
  });
  const trimmedQuery = searchQuery.trim();

  if (trimmedQuery !== "") {
    params.set("query", trimmedQuery);
  }

  if (statusFilter !== "") {
    params.set("status", statusFilter);
  }

  return `/orders?${params.toString()}`;
}

function buildStatusCountEndpoint(status: OrderStatus) {
  const params = new URLSearchParams({
    page: "0",
    offset: "0",
    size: String(STATUS_COUNT_PAGE_SIZE),
    status,
  });

  return `/orders?${params.toString()}`;
}

function getHeaderNumber(headers: Headers, name: string) {
  const value = Number(headers.get(name));

  return Number.isFinite(value) ? value : null;
}

function getTotalRecords(headers: Headers, fallbackCount: number) {
  const totalCount = getHeaderNumber(headers, "X-Total-Count");

  if (totalCount !== null) {
    return totalCount;
  }

  return fallbackCount;
}

function getTotalPages(
  headers: Headers,
  totalRecords: number,
  pageSize = PAGE_SIZE,
) {
  const totalPages = getHeaderNumber(headers, "X-Total-Pages");

  if (totalPages !== null) {
    return Math.max(1, totalPages);
  }

  return Math.max(1, Math.ceil(totalRecords / pageSize));
}

function getCurrentPage(headers: Headers, fallbackPage = 0) {
  const currentPage = getHeaderNumber(headers, "X-Current-Page");

  if (currentPage !== null && currentPage >= 0) {
    return currentPage;
  }

  return fallbackPage;
}

function clampPage(page: number, totalPages: number) {
  return Math.min(Math.max(page, 0), Math.max(totalPages - 1, 0));
}

function formatRepairOrderId(id: number) {
  return `RO-${String(id).padStart(4, "0")}`;
}

function formatCustomerId(id: number) {
  return `CUST-${String(id).padStart(3, "0")}`;
}

function formatDeviceId(id: number) {
  return `DEV-${String(id).padStart(3, "0")}`;
}

function formatReceivedAt(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function isEmptyCompletedAtValue(value: string | undefined) {
  if (value === undefined || value === "") {
    return true;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return date.getFullYear() <= 1971;
}

function formatCompletedAt(repairOrder: RepairOrder, emptyValue = "—") {
  const completedAt = repairOrder.completedAt ?? repairOrder.completion;

  if (!completedAt || isEmptyCompletedAtValue(completedAt)) {
    return emptyValue;
  }

  return formatReceivedAt(completedAt);
}

function getVisibleRange(pagination: RepairOrderPagination, rowCount: number) {
  if (rowCount === 0 || pagination.totalRecords === 0) {
    return "Showing 0 of 0 records";
  }

  const start = pagination.currentPage * PAGE_SIZE + 1;
  const end = Math.min(start + rowCount - 1, pagination.totalRecords);

  return `Showing ${start} - ${end} of ${pagination.totalRecords} records`;
}

function buildVisiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= 4) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }

  const pages = new Set<number>([0, totalPages - 1]);

  for (let page = currentPage - 1; page <= currentPage + 1; page += 1) {
    if (page >= 0 && page < totalPages) {
      pages.add(page);
    }
  }

  return [...pages].sort((left, right) => left - right);
}

function scrollToRegistryTop() {
  window.requestAnimationFrame(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

/**
 * Shows the repair order service queue with backend-backed search, status
 * filtering, status totals, and compact archive pagination.
 */
export function RepairOrderListPage() {
  const [repairOrders, setRepairOrders] = useState<RepairOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [statusCounts, setStatusCounts] = useState<
    Partial<Record<OrderStatus, number>>
  >({});
  const [pageJumpValue, setPageJumpValue] = useState("1");
  const [pagination, setPagination] = useState<RepairOrderPagination>({
    currentPage: 0,
    totalPages: 1,
    totalRecords: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoadingStatusCounts, setIsLoadingStatusCounts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageLinks, setPageLinks] = useState<Record<string, string>>({});

  const loadRepairOrderStatusCounts = useCallback(
    async (isCurrent: () => boolean) => {
      try {
        const loadedCounts: Partial<Record<OrderStatus, number>> = {};

        await Promise.all(
          repairOrderStatusCards.map(async ({ status }) => {
            const response = await getOrders(buildStatusCountEndpoint(status));
            loadedCounts[status] = getTotalRecords(
              response.headers,
              response.data.length,
            );
          }),
        );

        if (!isCurrent()) {
          return;
        }

        setStatusCounts(loadedCounts);
      } catch {
        if (!isCurrent()) {
          return;
        }

        setStatusCounts({});
      } finally {
        if (isCurrent()) {
          setIsLoadingStatusCounts(false);
        }
      }
    },
    [],
  );

  const loadRepairOrders = useCallback(
    async (endpoint: string) => {
      try {
        setError(null);
        setIsLoading(true);

        const response = await getOrders(endpoint);
        const links = parseLinks(response.headers.get("Link"));
        const totalRecords = getTotalRecords(
          response.headers,
          response.data.length,
        );
        const totalPages = getTotalPages(response.headers, totalRecords);
        const currentPage = clampPage(
          getCurrentPage(response.headers),
          totalPages,
        );

        setRepairOrders(response.data);
        setPageLinks(links);
        setPagination({
          currentPage,
          totalPages,
          totalRecords,
        });
        setPageJumpValue(String(currentPage + 1));
      } catch {
        setError(
          "The backend request failed. Check whether the API is running and reachable.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const loadPage = useCallback(
    (page: number) =>
      loadRepairOrders(
        buildRepairOrdersEndpoint(page, searchQuery, statusFilter),
      ),
    [loadRepairOrders, searchQuery, statusFilter],
  );

  useEffect(() => {
    let isCurrent = true;

    const timeoutId = window.setTimeout(() => {
      void loadRepairOrderStatusCounts(() => isCurrent);
    }, 0);

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [loadRepairOrderStatusCounts]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadPage(0);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [loadPage]);

  const visiblePages = useMemo(
    () => buildVisiblePages(pagination.currentPage, pagination.totalPages),
    [pagination.currentPage, pagination.totalPages],
  );
  const visibleRange = getVisibleRange(pagination, repairOrders.length);
  const canGoPrevious = !!pageLinks.prev && !isLoading;
  const canGoNext = !!pageLinks.next && !isLoading;

  async function loadExportRepairOrders() {
    const exportedRepairOrders: RepairOrder[] = [];
    const exportedIds = new Set<number>();

    for (let page = 0; page < MAX_EXPORT_PAGES; page += 1) {
      const response = await getOrders(
        buildRepairOrdersEndpoint(
          page,
          searchQuery,
          statusFilter,
          EXPORT_PAGE_SIZE,
        ),
      );
      const totalRecords = getHeaderNumber(response.headers, "X-Total-Count");
      const totalPages = getHeaderNumber(response.headers, "X-Total-Pages");
      const newRepairOrders = response.data.filter((repairOrder) => (
        !exportedIds.has(repairOrder.id)
      ));

      newRepairOrders.forEach((repairOrder) => exportedIds.add(repairOrder.id));
      exportedRepairOrders.push(...newRepairOrders);

      if (response.data.length === 0 || newRepairOrders.length === 0) {
        break;
      }

      if (totalRecords !== null && exportedRepairOrders.length >= totalRecords) {
        break;
      }

      if (totalPages !== null && page >= totalPages - 1) {
        break;
      }

      if (totalRecords === null && totalPages === null && response.data.length < EXPORT_PAGE_SIZE) {
        break;
      }
    }

    return exportedRepairOrders;
  }

  async function handleExport(format: ExportFileFormat) {
    try {
      setError(null);
      setIsExporting(true);

      const exportedRepairOrders = await loadExportRepairOrders();

      downloadTableExport<RepairOrder>({
        filenameBase: "fixdesk-repair-orders",
        format,
        rootElement: "repairOrders",
        rowElement: "repairOrder",
        rows: exportedRepairOrders,
        columns: [
          {
            header: "Order ID",
            xmlTag: "orderId",
            value: (repairOrder) => formatRepairOrderId(repairOrder.id),
          },
          {
            header: "Customer ID",
            xmlTag: "customerId",
            value: (repairOrder) => formatCustomerId(repairOrder.customerId),
          },
          {
            header: "Device ID",
            xmlTag: "deviceId",
            value: (repairOrder) => formatDeviceId(repairOrder.deviceId),
          },
          {
            header: "Issue Notes",
            xmlTag: "issueNotes",
            value: (repairOrder) => repairOrder.issueNotes,
          },
          {
            header: "Status",
            xmlTag: "status",
            value: (repairOrder) => repairOrder.status,
          },
          {
            header: "Received At",
            xmlTag: "receivedAt",
            value: (repairOrder) => formatReceivedAt(repairOrder.receivedAt),
          },
          {
            header: "Completed At",
            xmlTag: "completedAt",
            value: (repairOrder) => formatCompletedAt(repairOrder, ""),
          },
        ],
      });
    } catch {
      setError(
        "The repair order export failed. Check whether the backend API is still reachable.",
      );
    } finally {
      setIsExporting(false);
    }
  }

  async function loadRepairOrderPageWithScroll(endpoint: string) {
    await loadRepairOrders(endpoint);
    scrollToRegistryTop();
  }

  async function loadPageWithScroll(page: number) {
    await loadPage(page);
    scrollToRegistryTop();
  }

  function handlePageJump() {
    const requestedPage = Number(pageJumpValue);

    if (!Number.isInteger(requestedPage) || requestedPage < 1) {
      setPageJumpValue(String(pagination.currentPage + 1));
      return;
    }

    void loadPageWithScroll(clampPage(requestedPage - 1, pagination.totalPages));
  }

  function handleStatusCardClick(status: OrderStatus) {
    setStatusFilter((currentStatusFilter) =>
      currentStatusFilter === status ? "" : status,
    );
  }

  return (
    <section className="registry-page registry-page--repair-orders">
      <header className="registry-header">
        <div>
          <p className="registry-header__eyebrow">
            System Index: {pagination.totalRecords} Service Tickets
          </p>
          <h1>Module / Repair Orders</h1>
        </div>

        <Link className="registry-primary-action" to="/repair-orders/new">
          <span aria-hidden="true">+</span>
          New Order
        </Link>
      </header>

      <div
        className="repair-status-summary"
        aria-label="Repair order status overview"
      >
        {repairOrderStatusCards.map(({ status, label, className }) => {
          const count = statusCounts[status];
          const isActive = statusFilter === status;

          return (
            <button
              key={status}
              className={`repair-status-card ${className}`}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleStatusCardClick(status)}
            >
              <span className="repair-status-card__value">
                {isLoadingStatusCounts ? "—" : (count ?? 0)}
              </span>
              <span className="repair-status-card__label">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="registry-toolbar">
        <label
          className="registry-search"
          htmlFor="repair-order-registry-search"
        >
          <span className="registry-search__label">Search repair orders</span>
          <span className="registry-search__icon" aria-hidden="true">
            ⌕
          </span>
          <input
            id="repair-order-registry-search"
            type="search"
            placeholder="QUERY: ID, CUSTOMER, DEVICE, OR NOTES..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>

        <label
          className="registry-status-filter"
          htmlFor="repair-order-status-filter"
        >
          <span>Status</span>
          <select
            id="repair-order-status-filter"
            aria-label="Filter repair orders by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All Statuses</option>
            <option value={OrderStatus.RECEIVED}>Received</option>
            <option value={OrderStatus.IN_REPAIR}>In Repair</option>
            <option value={OrderStatus.WAITING_FOR_PARTS}>
              Waiting For Parts
            </option>
            <option value={OrderStatus.COMPLETED}>Completed</option>
            <option value={OrderStatus.CANCELLED}>Cancelled</option>
          </select>
        </label>

        <div className="registry-toolbar__actions registry-export-actions">
          <button
            className="registry-secondary-action"
            type="button"
            disabled={isExporting || isLoading || pagination.totalRecords === 0}
            onClick={() => {
              void handleExport("csv");
            }}
          >
            <span aria-hidden="true">⇩</span>
            CSV
          </button>

          <button
            className="registry-secondary-action"
            type="button"
            disabled={isExporting || isLoading || pagination.totalRecords === 0}
            onClick={() => {
              void handleExport("xml");
            }}
          >
            <span aria-hidden="true">⇩</span>
            XML
          </button>
        </div>
      </div>

      {isLoading && (
        <LoadingState
          title="Loading repair orders"
          description="Fetching service tickets from the backend."
        />
      )}

      {!isLoading && error && (
        <ErrorState
          title="Repair orders could not be loaded"
          description={error}
        />
      )}

      {!isLoading && !error && repairOrders.length > 0 && (
        <div className="registry-table-shell">
          <div className="registry-table-scroll">
            <table className="registry-table registry-table--repair-orders">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer ID</th>
                  <th>Device ID</th>
                  <th>Status</th>
                  <th>Received At</th>
                  <th>Completed</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {repairOrders.map((repairOrder) => (
                  <tr key={repairOrder.id}>
                    <td>{formatRepairOrderId(repairOrder.id)}</td>
                    <td className="registry-table__mono">
                      {formatCustomerId(repairOrder.customerId)}
                    </td>
                    <td className="registry-table__mono">
                      {formatDeviceId(repairOrder.deviceId)}
                    </td>
                    <td>
                      <StatusBadge status={repairOrder.status} />
                    </td>
                    <td className="registry-table__mono">
                      {formatReceivedAt(repairOrder.receivedAt)}
                    </td>
                    <td className="registry-table__mono">
                      {formatCompletedAt(repairOrder)}
                    </td>
                    <td>
                      <Link
                        className="registry-action-link"
                        to={`/repair-orders/${repairOrder.id}`}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <footer className="registry-pagination">
            <span>{visibleRange}</span>

            <div className="registry-pagination__controls">
              <button
                className="registry-page-button"
                type="button"
                disabled={!canGoPrevious}
                onClick={() => {
                  if (pageLinks.prev) {
                    void loadRepairOrderPageWithScroll(pageLinks.prev);
                  }
                }}
                aria-label="Previous repair order page"
              >
                ‹
              </button>

              {visiblePages.map((page, index) => {
                const previousPage = visiblePages[index - 1];
                const shouldShowGap =
                  previousPage !== undefined && page - previousPage > 1;

                return (
                  <span className="registry-page-button-group" key={page}>
                    {shouldShowGap && (
                      <span className="registry-pagination__ellipsis">...</span>
                    )}
                    <button
                      className="registry-page-button"
                      type="button"
                      disabled={isLoading || page === pagination.currentPage}
                      aria-current={
                        page === pagination.currentPage ? "page" : undefined
                      }
                      onClick={() => {
                        void loadPageWithScroll(page);
                      }}
                    >
                      {page + 1}
                    </button>
                  </span>
                );
              })}

              <button
                className="registry-page-button"
                type="button"
                disabled={!canGoNext}
                onClick={() => {
                  if (pageLinks.next) {
                    void loadRepairOrderPageWithScroll(pageLinks.next);
                  }
                }}
                aria-label="Next repair order page"
              >
                ›
              </button>

              <form
                className="registry-page-jump"
                onSubmit={(event) => {
                  event.preventDefault();
                  handlePageJump();
                }}
              >
                <label htmlFor="repair-orders-page-jump">Go to:</label>
                <input
                  id="repair-orders-page-jump"
                  type="number"
                  min="1"
                  max={pagination.totalPages}
                  value={pageJumpValue}
                  disabled={isLoading}
                  onChange={(event) => setPageJumpValue(event.target.value)}
                />
              </form>
            </div>
          </footer>
        </div>
      )}

      {!isLoading && !error && repairOrders.length === 0 && (
        <EmptyState
          title="No repair orders found"
          description="Adjust your search or status filter, or create a new repair order. Use id:2, customer:3, or device:4 for exact ID searches."
        />
      )}
    </section>
  );
}
