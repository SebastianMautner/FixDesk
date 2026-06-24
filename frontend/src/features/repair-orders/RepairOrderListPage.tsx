import { Link } from "react-router-dom";

import { PageHeader } from "../../shared/components/PageHeader";

/**
 * Shows the repair order overview page with search, status filter, and repair order table.
 */
export function RepairOrderListPage() {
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
        <input type="search" placeholder="Search repair orders..." />

        <select defaultValue="">
          <option value="">All statuses</option>
          <option value="RECEIVED">RECEIVED</option>
          <option value="IN_REPAIR">IN_REPAIR</option>
          <option value="WAITING_FOR_PARTS">WAITING_FOR_PARTS</option>
          <option value="CANCELLED">CANCELLED</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer ID</th>
            <th>Device ID</th>
            <th>Status</th>
            <th>Received At</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>5</td>
            <td>1</td>
            <td>1</td>
            <td>IN_REPAIR</td>
            <td>2026-06-12</td>
            <td>
              <Link to="/repair-orders/5">View</Link>
            </td>
          </tr>
          <tr>
            <td>6</td>
            <td>2</td>
            <td>2</td>
            <td>WAITING_FOR_PARTS</td>
            <td>2026-06-13</td>
            <td>
              <Link to="/repair-orders/6">View</Link>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}