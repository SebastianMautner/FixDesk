import { useCallback, useEffect, useState } from "react";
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

function matchesStatusFilter(repairOrder: RepairOrder, statusFilter: string) {
  return statusFilter === "" || repairOrder.status === statusFilter;
}

/**
 * Shows the repair order overview page with backend-loaded data, search, and status filter.
 */
export function RepairOrderListPage() {
  const [repairOrders, setRepairOrders] = useState<RepairOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextOrdersUrl, setNextOrdersUrl] = useState<string | null>(null);

  const loadRepairOrders = useCallback(async (endpoint = "/orders?size=20", append = false) => {
    try {
      setError(null);

      if (!append) {
        setIsLoading(true);
      }

      const response = await getOrders(endpoint);
      const links = parseLinks(response.headers.get("Link"));

      setRepairOrders((currentRepairOrders) =>
        append ? [...currentRepairOrders, ...response.data] : response.data,
      );
      setNextOrdersUrl(links.next ?? null);
    } catch {
      setError("The backend request failed. Check whether the API is running and reachable.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const trimmedQuery = searchQuery.trim();
      const endpoint = trimmedQuery
        ? `/orders?size=20&query=${encodeURIComponent(trimmedQuery)}`
        : "/orders?size=20";

      // Loading backend data on page entry and search changes intentionally updates local page state.
      void loadRepairOrders(endpoint);
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [loadRepairOrders, searchQuery]);

  const filteredRepairOrders = repairOrders.filter((repairOrder) =>
    matchesStatusFilter(repairOrder, statusFilter),
  );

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
          placeholder="Search repair orders..."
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
        <>
          <DataTable
            columns={repairOrderColumns}
            rows={filteredRepairOrders}
            getRowKey={(repairOrder) => repairOrder.id}
          />

          {nextOrdersUrl ? (
            <button
              className="button-link load-more-button"
              type="button"
              onClick={() => loadRepairOrders(nextOrdersUrl, true)}
            >
              Load more repair orders
            </button>
          ) : null}
        </>
      ) : null}

      {!isLoading && !error && filteredRepairOrders.length === 0 ? (
        <EmptyState
          title="No repair orders found"
          description="Adjust your search or status filter, or create a new repair order."
        />
      ) : null}
    </section>
  );
}
