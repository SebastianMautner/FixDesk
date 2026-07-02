import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
import { PaginationControls } from "../../shared/components/PaginationControls";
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
    header: "Status",
    render: (repairOrder: RepairOrder) => <StatusBadge status={repairOrder.status} />,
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
    header: "Received",
    render: (repairOrder: RepairOrder) => repairOrder.receivedAt,
  },
  {
    header: "Action",
    render: (repairOrder: RepairOrder) => (
      <Link to={`/repair-orders/${repairOrder.id}`}>View</Link>
    ),
  },
];

function buildOrdersEndpoint(page: number, searchQuery: string, statusFilter: string) {
  const offset = page * PAGE_SIZE;
  const params = new URLSearchParams({
    page: String(page),
    offset: String(offset),
    size: String(PAGE_SIZE),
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

function getHeaderNumber(headers: Headers, name: string) {
  const value = Number(headers.get(name));

  return Number.isFinite(value) ? value : null;
}

function getTotalPages(headers: Headers) {
  const totalPages = getHeaderNumber(headers, "X-Total-Pages");

  if (totalPages !== null) {
    return Math.max(1, totalPages);
  }

  const totalCount = getHeaderNumber(headers, "X-Total-Count");

  if (totalCount !== null) {
    return Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  }

  return 1;
}

function getCurrentPage(headers: Headers, fallbackPage: number) {
  const currentPage = getHeaderNumber(headers, "X-Current-Page");

  if (currentPage !== null && currentPage >= 0) {
    return currentPage;
  }

  return fallbackPage;
}

/**
 * Shows the repair order overview page with backend-backed search, status filtering,
 * and pagination over the filtered backend result set.
 */
export function RepairOrderListPage() {
  const [repairOrders, setRepairOrders] = useState<RepairOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRepairOrders = useCallback(async (page = 0) => {
    try {
      setError(null);
      setIsLoading(true);

      const response = await getOrders(buildOrdersEndpoint(page, searchQuery, statusFilter));

      setRepairOrders(response.data);
      setCurrentPage(getCurrentPage(response.headers, page));
      setTotalPages(getTotalPages(response.headers));
    } catch {
      setError("The backend request failed. Check whether the API is running and reachable.");
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadRepairOrders(0);
    }, 250);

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
          placeholder="Search all orders, id:2, customer:3, device:4..."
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

        <PaginationControls
          ariaLabel="Repair order pagination"
          currentPage={currentPage}
          totalPages={totalPages}
          isLoading={isLoading}
          inputId="repair-orders-page-jump"
          onPageChange={(page) => loadRepairOrders(page)}
        />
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

      {!isLoading && !error && repairOrders.length > 0 ? (
        <DataTable
          columns={repairOrderColumns}
          rows={repairOrders}
          getRowKey={(repairOrder) => repairOrder.id}
        />
      ) : null}

      {!isLoading && !error && repairOrders.length === 0 ? (
        <EmptyState
          title="No repair orders found"
          description="Adjust your search or status filter, or create a new repair order. Use id:2, customer:3, or device:4 for exact ID searches."
        />
      ) : null}
    </section>
  );
}
