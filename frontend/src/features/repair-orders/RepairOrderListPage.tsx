import { useState } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { PageHeader } from "../../shared/components/PageHeader";
import { SearchInput } from "../../shared/components/SearchInput";
import { StatusBadge } from "../../shared/components/StatusBadge";
import { OrderStatus, type OrderStatus as OrderStatusType } from "../../shared/types";
import { orderDummy1, orderDummy2, type RepairOrder } from "./RepairOrderData";

const repairOrders: RepairOrder[] = [
  orderDummy1,
  orderDummy2
];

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

function matchesRepairOrderSearch(
  repairOrder: RepairOrder,
  searchQuery: string,
) {
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();

  if (normalizedSearchQuery === "") {
    return true;
  }

  const searchableRepairOrderText = [
    repairOrder.id,
    repairOrder.customerId,
    repairOrder.deviceId,
    repairOrder.status,
  ]
    .map(String)
    .join(" ")
    .toLowerCase();

  return searchableRepairOrderText.includes(normalizedSearchQuery);
}

/**
 * Shows the repair order overview page with search, status filter, and repair order table.
 */
export function RepairOrderListPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredRepairOrders = repairOrders.filter((repairOrder) => {
    const matchesSearch = matchesRepairOrderSearch(repairOrder, searchQuery);
    const matchesStatus =
      statusFilter === "" || repairOrder.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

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

      {filteredRepairOrders.length > 0 ? (
        <DataTable
          columns={repairOrderColumns}
          rows={filteredRepairOrders}
          getRowKey={(repairOrder) => repairOrder.id}
        />
      ) : (
        <EmptyState
          title="No repair orders found"
          description="Adjust your search or status filter, or create a new repair order."
        />
      )}
    </section>
  );
}