import { Link, useParams } from "react-router-dom";

const repairOrders = [
  {
    id: "5",
    customerId: "1",
    deviceId: "1",
    status: "IN_REPAIR",
    issueNotes: "Display is broken and battery drains quickly.",
    receivedAt: "2026-06-12",
    completedAt: "-",
    costEstimation: "180.00 EUR",
    finalCost: "-",
  },
  {
    id: "6",
    customerId: "2",
    deviceId: "2",
    status: "WAITING_FOR_PARTS",
    issueNotes: "Laptop battery does not charge reliably.",
    receivedAt: "2026-06-13",
    completedAt: "-",
    costEstimation: "220.00 EUR",
    finalCost: "-",
  },
];

export function RepairOrderDetailPage() {
  const { id } = useParams();
  const repairOrder = repairOrders.find((entry) => entry.id === id);

  if (!repairOrder) {
    return (
      <section>
        <h1>Repair order not found</h1>
        <p>No repair order with ID {id} exists in the scaffold data.</p>
        <Link to="/repair-orders">Back to Repair Orders</Link>
      </section>
    );
  }

  return (
    <section>
      <div className="record-card">
        <div className="record-card__header">
          Repair Order: {repairOrder.id}
        </div>

        <div className="record-card__body">
          <h1 className="record-card__title">{repairOrder.status}</h1>

          <dl>
            <dt>Customer ID</dt>
            <dd>{repairOrder.customerId}</dd>

            <dt>Device ID</dt>
            <dd>{repairOrder.deviceId}</dd>

            <dt>Issue Notes</dt>
            <dd>{repairOrder.issueNotes}</dd>

            <dt>Received At</dt>
            <dd>{repairOrder.receivedAt}</dd>

            <dt>Completed At</dt>
            <dd>{repairOrder.completedAt}</dd>

            <dt>Cost Estimation</dt>
            <dd>{repairOrder.costEstimation}</dd>

            <dt>Final Cost</dt>
            <dd>{repairOrder.finalCost}</dd>
          </dl>
        </div>

        <div className="record-card__footer">
          <span className="record-card__tag">Repair Order</span>

          <div className="actions">
            <Link
              className="button-link"
              to={`/repair-orders/${repairOrder.id}/edit`}
            >
              Edit Repair Order
            </Link>
            <Link to="/repair-orders">Back to Repair Orders</Link>
          </div>
        </div>
      </div>
    </section>
  );
}