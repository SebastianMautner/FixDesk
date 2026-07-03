import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { parseLinks } from "../../shared/api/httpClient";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { StatusBadge } from "../../shared/components/StatusBadge";
import type { Customer, Device, RepairOrder } from "../../shared/types";
import { getCustomer } from "../customers/CustomerApi";
import { getOrders } from "../repair-orders/RepairOrderApi";
import { deleteDevice, getDevice } from "./DeviceApi";

const DEVICE_RECORD_PAGE_SIZE = 100;

type PaginatedResponse<T> = {
  data: T[];
  headers: Headers;
};

type PaginatedLoader<T> = (endpoint?: string) => Promise<PaginatedResponse<T>>;

type DeviceRecordData = {
  device: Device;
  owner: Customer | null;
  repairOrders: RepairOrder[];
};

function buildPagedEndpoint(resourcePath: string, page: number) {
  const offset = page * DEVICE_RECORD_PAGE_SIZE;

  return `${resourcePath}?page=${page}&offset=${offset}&size=${DEVICE_RECORD_PAGE_SIZE}`;
}

async function loadAllPages<T>(
  resourcePath: string,
  loadPage: PaginatedLoader<T>,
) {
  const items: T[] = [];
  const visitedEndpoints = new Set<string>();
  let endpoint: string | null = buildPagedEndpoint(resourcePath, 0);

  while (endpoint !== null && !visitedEndpoints.has(endpoint)) {
    visitedEndpoints.add(endpoint);

    const response = await loadPage(endpoint);
    items.push(...response.data);

    const links = parseLinks(response.headers.get("Link"));
    endpoint = links.next ?? null;
  }

  return items;
}

function formatDeviceRecordId(id: number) {
  return `#DEV-${String(id).padStart(4, "0")}`;
}

function formatCustomerRecordId(id: number) {
  return `#CUST-${String(id).padStart(4, "0")}`;
}

function formatDateTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}


function sortRepairOrdersByNewest(repairOrders: RepairOrder[]) {
  return [...repairOrders].sort((left, right) => {
    const rightDate = Date.parse(right.receivedAt);
    const leftDate = Date.parse(left.receivedAt);

    if (!Number.isNaN(rightDate) && !Number.isNaN(leftDate) && rightDate !== leftDate) {
      return rightDate - leftDate;
    }

    return right.id - left.id;
  });
}

/**
 * Shows one backend-loaded device in the same dark technical record layout used
 * by the customer record page. Ownership and repair history are resolved from
 * backend data when available.
 */
export function DeviceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recordData, setRecordData] = useState<DeviceRecordData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const loadDeviceRecord = useCallback(async () => {
    const deviceId = Number(id);

    if (!id || Number.isNaN(deviceId)) {
      setError("The device ID in the URL is invalid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const deviceResponse = await getDevice(deviceId);
      const device = deviceResponse.data;

      const [ownerResult, repairOrdersResult] = await Promise.allSettled([
        getCustomer(device.customerId),
        loadAllPages("/orders", getOrders),
      ]);

      setRecordData({
        device,
        owner: ownerResult.status === "fulfilled" ? ownerResult.value.data : null,
        repairOrders: repairOrdersResult.status === "fulfilled"
          ? repairOrdersResult.value.filter((repairOrder) => repairOrder.deviceId === device.id)
          : [],
      });
    } catch {
      setRecordData(null);
      setError("The backend request failed. Check whether the device exists and the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDeviceRecord();
  }, [loadDeviceRecord]);

  const device = recordData?.device ?? null;
  const purgeCode = device ? `PURGE-DEV-${device.id}` : "";

  const repairOrders = useMemo(() => {
    if (!recordData) return [];

    return sortRepairOrdersByNewest(recordData.repairOrders);
  }, [recordData]);

  if (isLoading) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <LoadingState
          title="Loading device record"
          description="Fetching hardware registry data from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <ErrorState title="Device could not be loaded" description={error} />
        <Link className="button-link" to="/devices">Back to Devices</Link>
      </section>
    );
  }

  if (!device || !recordData) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <EmptyState
          title="Device not found"
          description={`No device with ID ${id} exists in the backend.`}
        />
        <Link className="button-link" to="/devices">Back to Devices</Link>
      </section>
    );
  }

  return (
    <section className="customer-record-page device-record-page">
      <header className="customer-record-header device-record-header">
        <div>
          <p className="record-access-line">
            <span aria-hidden="true" />
            Registry Access Level 3
          </p>
          <h1>
            Device Record <span>/ {formatDeviceRecordId(device.id)}</span>
          </h1>
        </div>

        <div className="record-detail-actions">
          <Link className="record-action" to={`/devices/${device.id}/edit`}>
            <span aria-hidden="true">✎</span>
            Edit Device
          </Link>
          <button
            className="record-action record-action--danger"
            type="button"
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <span aria-hidden="true">⌧</span>
            Delete
          </button>
        </div>
      </header>

      <div className="device-record-grid">
        <aside className="customer-record-sidebar" aria-label="Device diagnostics and ownership">
          <section className="record-module record-module--identity device-record-diagnostics">
            <span className="record-module__corner" aria-hidden="true">⌁</span>
            <h2>Diagnostics</h2>

            <div className="record-field-stack">
              <div className="record-field">
                <span className="record-field__label">Registry State</span>
                <span className="record-state-badge record-state-badge--active">
                  <span aria-hidden="true">■</span>
                  Registered
                </span>
              </div>

              <div className="device-diagnostic-grid">
                <div className="record-field">
                  <span className="record-field__label">Device ID</span>
                  <strong>{device.id}</strong>
                </div>

                <div className="record-field">
                  <span className="record-field__label">Type</span>
                  <strong>{device.type}</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="record-module record-module--assets device-maintenance-module device-maintenance-module--compact">
            <header className="linked-assets-header">
              <h2>Maintenance Log</h2>
              <Link
                className="registry-primary-action registry-primary-action--small"
                to={`/repair-orders/new?deviceId=${device.id}&customerId=${device.customerId}`}
              >
                <span aria-hidden="true">+</span>
                New Order
              </Link>
            </header>

            {repairOrders.length > 0 ? (
              <div className="linked-assets-table-scroll">
                <table className="linked-assets-table linked-assets-table--compact-log">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {repairOrders.map((repairOrder) => (
                      <tr key={repairOrder.id}>
                        <td>
                          <strong>ORD-{String(repairOrder.id).padStart(4, "0")}</strong>
                          <span>{formatDateTime(repairOrder.receivedAt)}</span>
                        </td>
                        <td>
                          <StatusBadge status={repairOrder.status} />
                        </td>
                        <td>
                          <Link
                            className="linked-assets-action"
                            to={`/repair-orders/${repairOrder.id}`}
                            aria-label={`Open repair order ${repairOrder.id}`}
                          >
                            ▻
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="linked-assets-empty">No repair orders found for this device.</p>
            )}
          </section>
        </aside>

        <div className="customer-record-main">
          <section className="record-module device-hardware-module">
            <header className="device-module-header">
              <h2>Hardware Specs</h2>
              <span className="record-state-badge record-state-badge--registered">
                Verified
              </span>
            </header>

            <div className="device-spec-grid">
              <div className="record-field">
                <span className="record-field__label">Model Designation</span>
                <strong>{device.model}</strong>
              </div>

              <div className="record-field">
                <span className="record-field__label">Serial No.</span>
                <code>{device.serialNumber}</code>
              </div>

              <div className="record-field">
                <span className="record-field__label">Type</span>
                <strong>{device.type}</strong>
              </div>

              <div className="record-field">
                <span className="record-field__label">Manufacturer</span>
                <strong>{device.brand}</strong>
              </div>
            </div>

            {device.notes.trim().length > 0 && (
              <div className="device-note-panel">
                <span className="record-field__label">Device Notes</span>
                <p>{device.notes}</p>
              </div>
            )}
          </section>

          <section className="record-module device-ownership-module">
            <header className="device-module-header">
              <h2>Owner Binding</h2>
              <span className="record-state-badge record-state-badge--active">
                Active
              </span>
            </header>

            <Link
              className="device-owner-card device-owner-card--wide"
              to={`/customers/${device.customerId}`}
            >
              <span className="record-field__label">
                Customer ID: {formatCustomerRecordId(device.customerId)}
              </span>
              <strong>
                {recordData.owner
                  ? `${recordData.owner.name} ${recordData.owner.surname}`
                  : "Unknown Customer"}
              </strong>
              <span>
                <span aria-hidden="true">↪</span>
                Open linked customer record
              </span>
            </Link>
          </section>
        </div>
      </div>

      {isDeleteDialogOpen && (
        <div className="confirm-dialog__backdrop" role="presentation">
          <div
            className="confirm-dialog confirm-dialog--record"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-device-title"
          >
            <p className="confirm-dialog__eyebrow">Critical Action</p>
            <h2 id="delete-device-title">Purge Device Record</h2>
            <p>
              You are about to permanently delete <strong>{formatDeviceRecordId(device.id)}</strong> from FixDesk.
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
    if (!device || deleteConfirmation !== purgeCode) return;

    try {
      setIsDeleting(true);
      await deleteDevice(device.id);
      navigate("/devices");
    } catch {
      setError("The device could not be deleted. Please try again.");
      setIsDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  }
}
