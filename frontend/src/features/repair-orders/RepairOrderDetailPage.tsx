import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { StatusBadge } from "../../shared/components/StatusBadge";
import type { Customer, Device, RepairOrder } from "../../shared/types";
import { getCustomer } from "../customers/CustomerApi";
import { getDevice } from "../devices/DeviceApi";
import { deleteOrder, getOrder } from "./RepairOrderApi";

type RepairOrderRecordData = {
  repairOrder: RepairOrder;
  device: Device | null;
  customer: Customer | null;
};

function formatRepairOrderRecordId(id: number) {
  return `#RO-${String(id).padStart(4, "0")}`;
}

function formatDeviceRecordId(id: number) {
  return `#DEV-${String(id).padStart(4, "0")}`;
}

function formatCustomerRecordId(id: number) {
  return `#CUST-${String(id).padStart(4, "0")}`;
}

function formatDateTime(value: string | undefined) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatMoney(value: number | undefined) {
  if (typeof value !== "number") {
    return "—";
  }

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function getCompletedAt(repairOrder: RepairOrder) {
  return repairOrder.completion ?? repairOrder.completedAt;
}

/**
 * Shows one backend-loaded repair order as a dark FixDesk service record.
 * The page only displays fields that exist in the current backend model and
 * resolves the linked device and customer as supporting context.
 */
export function RepairOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recordData, setRecordData] = useState<RepairOrderRecordData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const loadRepairOrderRecord = useCallback(async () => {
    const repairOrderId = Number(id);

    if (!id || Number.isNaN(repairOrderId)) {
      setError("The repair order ID in the URL is invalid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const repairOrderResponse = await getOrder(repairOrderId);
      const repairOrder = repairOrderResponse.data;

      const [deviceResult, customerResult] = await Promise.allSettled([
        getDevice(repairOrder.deviceId),
        getCustomer(repairOrder.customerId),
      ]);

      setRecordData({
        repairOrder,
        device: deviceResult.status === "fulfilled" ? deviceResult.value.data : null,
        customer: customerResult.status === "fulfilled" ? customerResult.value.data : null,
      });
    } catch {
      setRecordData(null);
      setError("The backend request failed. Check whether the repair order exists and the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadRepairOrderRecord();
  }, [loadRepairOrderRecord]);

  const repairOrder = recordData?.repairOrder ?? null;
  const purgeCode = repairOrder ? `PURGE-RO-${repairOrder.id}` : "";

  if (isLoading) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <LoadingState
          title="Loading service record"
          description="Fetching repair order data from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <ErrorState title="Repair order could not be loaded" description={error} />
        <Link className="button-link" to="/repair-orders">Back to Repair Orders</Link>
      </section>
    );
  }

  if (!repairOrder || !recordData) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <EmptyState
          title="Repair order not found"
          description={`No repair order with ID ${id} exists in the backend.`}
        />
        <Link className="button-link" to="/repair-orders">Back to Repair Orders</Link>
      </section>
    );
  }

  return (
    <section className="customer-record-page repair-record-page">
      <header className="customer-record-header repair-record-header">
        <div>
          <p className="record-access-line">
            <span aria-hidden="true" />
            Service Queue Entry
          </p>
          <h1 className="repair-record-title">
            <span className="repair-record-title__label">Service Record</span>
            <span className="repair-record-title__id">{formatRepairOrderRecordId(repairOrder.id)}</span>
          </h1>
        </div>

        <div className="record-detail-actions">
          <Link className="record-action" to={`/repair-orders/${repairOrder.id}/edit`}>
            <span aria-hidden="true">✎</span>
            Edit Ticket
          </Link>
          <button
            className="record-action record-action--danger"
            type="button"
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <span aria-hidden="true">⌧</span>
            Delete Ticket
          </button>
        </div>
      </header>

      <div className="repair-record-grid">
        <aside className="customer-record-sidebar" aria-label="Service metadata">
          <section className="record-module repair-metadata-module">
            <h2>Service Metadata</h2>

            <div className="repair-metadata-list">
              <div className="repair-metadata-row">
                <span className="record-field__label">Order Status</span>
                <StatusBadge status={repairOrder.status} />
              </div>

              <div className="repair-metadata-row">
                <span className="record-field__label">Received</span>
                <strong>{formatDateTime(repairOrder.receivedAt)}</strong>
              </div>

              <div className="repair-metadata-row">
                <span className="record-field__label">Completed</span>
                <strong>{formatDateTime(getCompletedAt(repairOrder))}</strong>
              </div>

              <div className="repair-metadata-row">
                <span className="record-field__label">Cost Estimate</span>
                <strong>{formatMoney(repairOrder.costEstimation)}</strong>
              </div>

              <div className="repair-metadata-row">
                <span className="record-field__label">Final Cost</span>
                <strong>{formatMoney(repairOrder.finalCost)}</strong>
              </div>
            </div>
          </section>

          <section className="record-module repair-target-module">
            <h2>Hardware Target</h2>

            <div className="record-field-stack">
              <div className="record-field repair-readonly-field">
                <span className="record-field__label">Device ID</span>
                <Link to={`/devices/${repairOrder.deviceId}`}>
                  {formatDeviceRecordId(repairOrder.deviceId)}
                </Link>
              </div>

              <div className="record-field repair-readonly-field">
                <span className="record-field__label">Model</span>
                <strong>{recordData.device?.model ?? "Unknown device"}</strong>
              </div>

              <div className="record-field repair-readonly-field">
                <span className="record-field__label">Serial Number</span>
                <code>{recordData.device?.serialNumber ?? "—"}</code>
              </div>

              <div className="record-field repair-readonly-field">
                <span className="record-field__label">Type / Brand</span>
                <strong>
                  {recordData.device
                    ? `${recordData.device.type} / ${recordData.device.brand}`
                    : "—"}
                </strong>
              </div>
            </div>
          </section>

        </aside>

        <div className="customer-record-main">
          <section className="record-module repair-notes-module">
            <header className="device-module-header repair-terminal-header">
              <h2>Diagnostic Notes</h2>
              <span className="record-state-badge record-state-badge--active">
                Online
              </span>
            </header>

            <div className="repair-terminal-panel">
              <p className="repair-terminal-prompt">&gt; ISSUE_REPORT_</p>
              <p>
                {repairOrder.issueNotes.trim().length > 0
                  ? repairOrder.issueNotes
                  : "No issue notes recorded for this repair order."}
              </p>
              <span className="repair-terminal-cursor" aria-hidden="true">_</span>
            </div>
          </section>

          <section className="record-module repair-links-module">
            <header className="linked-assets-header">
              <h2>Record Links</h2>
              <Link className="registry-primary-action registry-primary-action--small" to="/repair-orders">
                Back to Queue
              </Link>
            </header>

            <div className="repair-link-grid">
              <Link className="repair-link-card" to={`/customers/${repairOrder.customerId}`}>
                <span className="record-field__label">Customer Record</span>
                <strong>{formatCustomerRecordId(repairOrder.customerId)}</strong>
                <span>
                  {recordData.customer
                    ? `${recordData.customer.name} ${recordData.customer.surname}`
                    : "Open linked customer"}
                </span>
              </Link>

              <Link className="repair-link-card" to={`/devices/${repairOrder.deviceId}`}>
                <span className="record-field__label">Device Record</span>
                <strong>{formatDeviceRecordId(repairOrder.deviceId)}</strong>
                <span>
                  {recordData.device
                    ? `${recordData.device.brand} ${recordData.device.model}`
                    : "Open linked device"}
                </span>
              </Link>
            </div>
          </section>
        </div>
      </div>

      {isDeleteDialogOpen && (
        <div className="confirm-dialog__backdrop" role="presentation">
          <div
            className="confirm-dialog confirm-dialog--record"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-repair-order-title"
          >
            <p className="confirm-dialog__eyebrow">Critical Action</p>
            <h2 id="delete-repair-order-title">Purge Service Record</h2>
            <p>
              You are about to permanently delete <strong>{formatRepairOrderRecordId(repairOrder.id)}</strong> from FixDesk.
              This action cannot be undone.
            </p>

            <label className="delete-confirmation-field" htmlFor="delete-confirmation">
              Type <strong>{purgeCode}</strong> to confirm
              <input
                id="delete-confirmation"
                type="text"
                value={deleteConfirmation}
                placeholder={purgeCode}
                onChange={(event) => setDeleteConfirmation(event.target.value)}
              />
            </label>

            <div className="confirm-dialog__actions">
              <button
                className="button-link"
                type="button"
                onClick={() => {
                  setDeleteConfirmation("");
                  setIsDeleteDialogOpen(false);
                }}
              >
                Abort
              </button>
              <button
                className="button-link button-link--danger"
                type="button"
                disabled={deleteConfirmation !== purgeCode || isDeleting}
                onClick={handleDelete}
              >
                {isDeleting ? "Purging..." : "Execute Purge"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );

  async function handleDelete() {
    if (!repairOrder || deleteConfirmation !== purgeCode) return;

    try {
      setIsDeleting(true);
      await deleteOrder(repairOrder.id);
      navigate("/repair-orders");
    } catch {
      setError("The repair order could not be deleted. Please try again.");
      setIsDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  }
}
