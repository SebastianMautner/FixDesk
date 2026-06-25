import { useState } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { PageHeader } from "../../shared/components/PageHeader";
import { SearchInput } from "../../shared/components/SearchInput";

type RepairOrder = {
  id: number;
  customerId: number;
  deviceId: number;
  status: string;
  receivedAt: string;
};

const repairOrders: RepairOrder[] = [
  {
    id: 5,
    customerId: 1,
    deviceId: 1,
    status: "IN_REPAIR",
    receivedAt: "2026-06-12",
  },
  {
    id: 6,
    customerId: 2,
    deviceId: 2,
    status: "WAITING_FOR_PARTS",
    receivedAt: "2026-06-13",
  },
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
    render: (repairOrder: RepairOrder) => repairOrder.status,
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

/**
 * Shows the repair order overview page with search, status filter, and repair order table.
 */
export function RepairOrderListPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();

  const filteredRepairOrders = repairOrders.filter((repairOrder) => {
    const searchableRepairOrderText = [
      repairOrder.id,
      repairOrder.customerId,
      repairOrder.deviceId,
      repairOrder.status,
    ]
      .map(String)
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      searchableRepairOrderText.includes(normalizedSearchQuery);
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
          <option value="RECEIVED">RECEIVED</option>
          <option value="IN_REPAIR">IN_REPAIR</option>
          <option value="WAITING_FOR_PARTS">WAITING_FOR_PARTS</option>
          <option value="CANCELLED">CANCELLED</option>
          <option value="COMPLETED">COMPLETED</option>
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