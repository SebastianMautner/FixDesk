import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { StatusBadge } from "../../shared/components/StatusBadge";
import type { RepairOrder } from "../../shared/types";
import { deleteOrder, getOrder } from "./RepairOrderApi";

function formatOptionalValue(value: number | string | undefined) {
  return value === undefined || value === "" ? "-" : value;
}

function getCompletedAt(repairOrder: RepairOrder) {
  return repairOrder.completion ?? repairOrder.completedAt;
}

/**
 * Shows one backend-loaded repair order and allows editing or deleting it.
 */
export function RepairOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [repairOrder, setRepairOrder] = useState<RepairOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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
      setActionError(null);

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
            <button
              className="button-link button-link--danger"
              type="button"
              onClick={() => {
                setActionError(null);
                setIsDeleteDialogOpen(true);
              }}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Repair Order"}
            </button>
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

      {isDeleteDialogOpen ? (
        <div
          className="confirm-dialog__backdrop"
          role="presentation"
          onClick={() => {
            if (!isDeleting) setIsDeleteDialogOpen(false);
          }}
        >
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-repair-order-title"
            aria-describedby="delete-repair-order-description"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="confirm-dialog__eyebrow">Confirm delete</p>

            <h2 id="delete-repair-order-title">
              Delete repair order #{repairOrder.id}?
            </h2>

            <p id="delete-repair-order-description">
              This removes the repair order from the backend. The action cannot be undone.
            </p>

            {actionError ? (
              <p className="confirm-dialog__error" role="alert">
                {actionError}
              </p>
            ) : null}

            <div className="confirm-dialog__actions">
              <button
                className="button-link"
                type="button"
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="button-link button-link--danger"
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );

  async function handleDelete() {
    if (!repairOrder || isDeleting) return;

    try {
      setIsDeleting(true);
      setActionError(null);
      await deleteOrder(repairOrder.id);
      navigate("/repair-orders");
    } catch {
      setActionError("The repair order could not be deleted. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }
}
