import { Link, useParams } from "react-router-dom";
import { orderDummy1, orderDummy2 } from "./RepairOrderData";
import { StatusBadge } from "../../shared/components/StatusBadge";

const repairOrders = [
  orderDummy1,
  orderDummy2
];

/**
 * Shows the detail view for a single repair order from the static scaffold data.
 */
export function RepairOrderDetailPage() {
  const { id } = useParams();
  const repairOrder = repairOrders.find((entry) => entry.id === Number(id));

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
          <h1 className="record-card__title">
            Repair Order #{repairOrder.id}
          </h1>

          <dl>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={repairOrder.status} />
            </dd>

            <dt>Customer ID</dt>
            <dd>{repairOrder.customerId}</dd>

            <dt>Device ID</dt>
            <dd>{repairOrder.deviceId}</dd>

            <dt>Issue Notes</dt>
            <dd>{repairOrder.issueNotes}</dd>

            <dt>Received At</dt>
            <dd>{repairOrder.receivedAt}</dd>

            <dt>Completed At</dt>
            <dd>{repairOrder.completedAt === undefined ? "-":repairOrder.completedAt}</dd>

            <dt>Cost Estimation</dt>
            <dd>{repairOrder.costEstimation}</dd>

            <dt>Final Cost</dt>
            <dd>{repairOrder.finalCost===undefined?"-":repairOrder.finalCost}</dd>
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