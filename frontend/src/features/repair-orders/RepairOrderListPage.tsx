import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { parseLinks } from "../../shared/api/httpClient";
import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
import { SearchInput } from "../../shared/components/SearchInput";
import { StatusBadge } from "../../shared/components/StatusBadge";
import { OrderStatus, type RepairOrder } from "../../shared/types";
import { getOrders } from "./RepairOrderApi";

const PAGE_SIZE = 20;

const repairOrderColumns = [
  {
    header: "ID",
    render: (repairOrder: RepairOrder) => repairOrder.id,
  },
  {
    header: "Customer ID",
    render: (repairOrder: RepairOrder) => repairOrder.customerId,
  },
  {
    header: "Device ID",
    render: (repairOrder: RepairOrder) => repairOrder.deviceId,
  },
  {
    header: "Status",
    render: (repairOrder: RepairOrder) => (
      <StatusBadge status={repairOrder.status} />
    ),
  },
  {
    header: "Received At",
    render: (repairOrder: RepairOrder) => repairOrder.receivedAt,
  },
  {
    header: "Action",
    render: (repairOrder: RepairOrder) => (
      <Link to={`/repair-orders/${repairOrder.id}`}>View</Link>
    ),
  },
];

function buildOrdersEndpoint(page: number) {
  const offset = page * PAGE_SIZE;

  return `/orders?page=${page}&offset=${offset}&size=${PAGE_SIZE}`;
}

function getPageFromEndpoint(endpoint: string, fallbackPage: number) {
  try {
    const url = new URL(endpoint, window.location.origin);
    const pageParam = url.searchParams.get("page");

    if (pageParam !== null) {
      const page = Number(pageParam);

      if (Number.isFinite(page) && page >= 0) {
        return page;
      }
    }

    const offset = Number(url.searchParams.get("offset"));
    const size = Number(url.searchParams.get("size") ?? PAGE_SIZE);

    if (Number.isFinite(offset) && offset >= 0 && Number.isFinite(size) && size > 0) {
      return Math.floor(offset / size);
    }

    return fallbackPage;
  } catch {
    return fallbackPage;
  }
}

function normalizeSearchQuery(searchQuery: string) {
  return searchQuery.trim().toLowerCase();
}

function getExactIdSearch(searchQuery: string) {
  const normalizedQuery = normalizeSearchQuery(searchQuery);
  const match = /^(?:#|id:?|order:?|repair-order:?|repairorder:?)\s*(\d+)$/.exec(normalizedQuery);

  if (match) {
    return Number(match[1]);
  }

  if (/^\d+$/.test(normalizedQuery)) {
    return Number(normalizedQuery);
  }

  return null;
}

function getExactCustomerIdSearch(searchQuery: string) {
  const normalizedQuery = normalizeSearchQuery(searchQuery);
  const match = /^(?:customer|customerid|customer-id):?\s*(\d+)$/.exec(normalizedQuery);

  return match ? Number(match[1]) : null;
}

function getExactDeviceIdSearch(searchQuery: string) {
  const normalizedQuery = normalizeSearchQuery(searchQuery);
  const match = /^(?:device|deviceid|device-id):?\s*(\d+)$/.exec(normalizedQuery);

  return match ? Number(match[1]) : null;
}

function matchesStatusFilter(repairOrder: RepairOrder, statusFilter: string) {
  return statusFilter === "" || repairOrder.status === statusFilter;
}

function getRepairOrderSearchText(repairOrder: RepairOrder) {
  return [
    repairOrder.status,
    repairOrder.issueNotes,
    repairOrder.receivedAt,
    repairOrder.completedAt,
    repairOrder.completion,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function matchesSearch(repairOrder: RepairOrder, searchQuery: string) {
  const normalizedQuery = normalizeSearchQuery(searchQuery);

  if (normalizedQuery === "") {
    return true;
  }

  const exactId = getExactIdSearch(normalizedQuery);

  if (exactId !== null) {
    return repairOrder.id === exactId;
  }

  const exactCustomerId = getExactCustomerIdSearch(normalizedQuery);

  if (exactCustomerId !== null) {
    return repairOrder.customerId === exactCustomerId;
  }

  const exactDeviceId = getExactDeviceIdSearch(normalizedQuery);

  if (exactDeviceId !== null) {
    return repairOrder.deviceId === exactDeviceId;
  }

  return getRepairOrderSearchText(repairOrder).includes(normalizedQuery);
}

/**
 * Shows the repair order overview page with backend pagination, client-side search,
 * and status filtering over the currently displayed order page.
 */
export function RepairOrderListPage() {
  const [repairOrders, setRepairOrders] = useState<RepairOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [pageInput, setPageInput] = useState("1");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextOrdersUrl, setNextOrdersUrl] = useState<string | null>(null);
  const [previousOrdersUrl, setPreviousOrdersUrl] = useState<string | null>(null);

  const filteredRepairOrders = repairOrders.filter(
    (repairOrder) =>
      matchesSearch(repairOrder, searchQuery) &&
      matchesStatusFilter(repairOrder, statusFilter),
  );

  const loadRepairOrders = useCallback(async (pageOrEndpoint: number | string = 0) => {
    const fallbackPage = typeof pageOrEndpoint === "number" ? pageOrEndpoint : 0;
    const endpoint = typeof pageOrEndpoint === "number"
      ? buildOrdersEndpoint(pageOrEndpoint)
      : pageOrEndpoint;
    const requestedPage = getPageFromEndpoint(endpoint, fallbackPage);

    try {
      setError(null);
      setIsLoading(true);

      const response = await getOrders(endpoint);
      const links = parseLinks(response.headers.get("Link"));

      setRepairOrders(response.data);
      setCurrentPage(requestedPage);
      setPageInput(String(requestedPage + 1));
      setNextOrdersUrl(links.next ?? null);
      setPreviousOrdersUrl(
        links.prev ?? links.previous ?? (requestedPage > 0 ? buildOrdersEndpoint(requestedPage - 1) : null),
      );
    } catch {
      setError("The backend request failed. Check whether the API is running and reachable.");
    } finally {
      setIsLoading(false);
    }
  }, []);


  function handlePageJump(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const requestedPage = Number(pageInput);

    if (!Number.isInteger(requestedPage) || requestedPage < 1) {
      setPageInput(String(currentPage + 1));
      return;
    }

    void loadRepairOrders(requestedPage - 1);
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadRepairOrders(0);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadRepairOrders]);

  return (
    <section>
      <PageHeader
        title="Repair Orders"
        description="Overview of repair jobs and their current status."
        action={{
          label: "Add Repair Order",
          to: "/repair-orders/new",
        }}
      />

      <div className="toolbar">
        <SearchInput
          label="Search repair orders"
          placeholder="Search current page, id:2, customer:3, device:4..."
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <select
          aria-label="Filter repair orders by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value={OrderStatus.RECEIVED}>RECEIVED</option>
          <option value={OrderStatus.IN_REPAIR}>IN_REPAIR</option>
          <option value={OrderStatus.WAITING_FOR_PARTS}>
            WAITING_FOR_PARTS
          </option>
          <option value={OrderStatus.CANCELLED}>CANCELLED</option>
          <option value={OrderStatus.COMPLETED}>COMPLETED</option>
        </select>

        <div className="pagination-controls" aria-label="Repair order pagination">
          <button
            className="button-link pagination-controls__button"
            type="button"
            onClick={() => loadRepairOrders(0)}
            disabled={currentPage === 0 || isLoading}
          >
            First
          </button>

          <button
            className="button-link pagination-controls__button"
            type="button"
            onClick={() => previousOrdersUrl && loadRepairOrders(previousOrdersUrl)}
            disabled={!previousOrdersUrl || isLoading}
          >
            Previous
          </button>

          <span className="pagination-controls__label">Page {currentPage + 1}</span>

          <form className="pagination-controls__jump" onSubmit={handlePageJump}>
            <label htmlFor="repair-orders-page-jump">Go to page</label>
            <input
              id="repair-orders-page-jump"
              min="1"
              type="number"
              value={pageInput}
              onChange={(event) => setPageInput(event.target.value)}
              disabled={isLoading}
            />
            <button
              className="button-link pagination-controls__button pagination-controls__button--compact"
              type="submit"
              disabled={isLoading}
            >
              Go
            </button>
          </form>

          <button
            className="button-link pagination-controls__button"
            type="button"
            onClick={() => nextOrdersUrl && loadRepairOrders(nextOrdersUrl)}
            disabled={!nextOrdersUrl || isLoading}
          >
            Next
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingState
          title="Loading repair orders"
          description="Fetching repair orders from the backend."
        />
      ) : null}

      {error ? (
        <ErrorState title="Repair orders could not be loaded" description={error} />
      ) : null}

      {!isLoading && !error && filteredRepairOrders.length > 0 ? (
        <DataTable
          columns={repairOrderColumns}
          rows={filteredRepairOrders}
          getRowKey={(repairOrder) => repairOrder.id}
        />
      ) : null}

      {!isLoading && !error && filteredRepairOrders.length === 0 ? (
        <EmptyState
          title="No repair orders found"
          description="Adjust your search or status filter, switch pages, or create a new repair order. Use id:2, customer:3, or device:4 for exact ID searches."
        />
      ) : null}
    </section>
  );
}
