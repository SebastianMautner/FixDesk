import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { StatusBadge } from "../../shared/components/StatusBadge";
import type { RepairOrder } from "../../shared/types";
import { getOrder } from "./RepairOrderApi";

function formatOptionalValue(value: number | string | undefined) {
  return value === undefined || value === "" ? "-" : value;
}

function getCompletedAt(repairOrder: RepairOrder) {
  return repairOrder.completion ?? repairOrder.completedAt;
}

/**
 * Shows one backend-loaded repair order.
 */
export function RepairOrderDetailPage() {
  const { id } = useParams();
  const [repairOrder, setRepairOrder] = useState<RepairOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRepairOrder = useCallback(async () => {
    const repairOrderId = Number(id);

    if (!id || Number.isNaN(repairOrderId)) {
      setError("The repair order ID in the URL is invalid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await getOrder(repairOrderId);
      setRepairOrder(response.data);
    } catch {
      setRepairOrder(null);
      setError("The backend request failed. Check whether the repair order exists and the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadRepairOrder();
  }, [loadRepairOrder]);

  if (isLoading) {
    return (
      <section>
        <LoadingState
          title="Loading repair order"
          description="Fetching the selected repair order from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section>
        <ErrorState title="Repair order could not be loaded" description={error} />
        <Link to="/repair-orders">Back to Repair Orders</Link>
      </section>
    );
  }

  if (!repairOrder) {
    return (
      <section>
        <EmptyState
          title="Repair order not found"
          description={`No repair order with ID ${id} exists in the backend.`}
        />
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
            <dd>{formatOptionalValue(getCompletedAt(repairOrder))}</dd>

            <dt>Cost Estimation</dt>
            <dd>{repairOrder.costEstimation}</dd>

            <dt>Final Cost</dt>
            <dd>{formatOptionalValue(repairOrder.finalCost)}</dd>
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
