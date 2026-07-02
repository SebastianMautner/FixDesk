import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { parseLinks } from "../../shared/api/httpClient";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { StatusBadge } from "../../shared/components/StatusBadge";
import type { Customer, Device, RepairOrder } from "../../shared/types";
import { deleteCustomer, getCustomer } from "./CustomerApi";
import { getDevices } from "../devices/DeviceApi";
import { getOrders } from "../repair-orders/RepairOrderApi";

const LINKED_ASSET_PAGE_SIZE = 100;

type PaginatedResponse<T> = {
  data: T[];
  headers: Headers;
};

type PaginatedLoader<T> = (endpoint?: string) => Promise<PaginatedResponse<T>>;

type CustomerRecordData = {
  customer: Customer;
  linkedDevices: Device[];
  repairOrders: RepairOrder[];
};

function buildPagedEndpoint(resourcePath: string, page: number) {
  const offset = page * LINKED_ASSET_PAGE_SIZE;

  return `${resourcePath}?page=${page}&offset=${offset}&size=${LINKED_ASSET_PAGE_SIZE}`;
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

function formatCustomerRecordId(id: number) {
  return `#CUST-${String(id).padStart(4, "0")}`;
}

function formatSubjectCode(customer: Customer) {
  const surnameCode = customer.surname.slice(0, 4).toUpperCase() || "NODE";

  return `CUST-${String(customer.id).padStart(4, "0")}-${surnameCode}`;
}

function formatDeviceRecordId(id: number) {
  return `DEV-${String(id).padStart(3, "0")}`;
}

function getLatestRepairOrderForDevice(
  repairOrders: RepairOrder[],
  deviceId: number,
) {
  return repairOrders
    .filter((repairOrder) => repairOrder.deviceId === deviceId)
    .sort((left, right) => {
      const rightDate = Date.parse(right.receivedAt);
      const leftDate = Date.parse(left.receivedAt);

      if (!Number.isNaN(rightDate) && !Number.isNaN(leftDate) && rightDate !== leftDate) {
        return rightDate - leftDate;
      }

      return right.id - left.id;
    })[0] ?? null;
}

/**
 * Shows one backend-loaded customer in a dark technical record layout.
 * Linked devices are resolved from the device archive and enriched with the
 * newest repair order status when repair order data is available.
 */
export function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recordData, setRecordData] = useState<CustomerRecordData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCustomerRecord = useCallback(async () => {
    const customerId = Number(id);

    if (!id || Number.isNaN(customerId)) {
      setError("The customer ID in the URL is invalid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const [customerResponse, devices, repairOrders] = await Promise.all([
        getCustomer(customerId),
        loadAllPages("/devices", getDevices),
        loadAllPages("/orders", getOrders),
      ]);

      setRecordData({
        customer: customerResponse.data,
        linkedDevices: devices.filter((device) => device.customerId === customerId),
        repairOrders,
      });
    } catch {
      setRecordData(null);
      setError("The backend request failed. Check whether the customer exists and the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCustomerRecord();
  }, [loadCustomerRecord]);

  const customer = recordData?.customer ?? null;
  const purgeCode = customer ? `PURGE-${customer.id}` : "";

  const linkedAssets = useMemo(() => {
    if (!recordData) return [];

    return recordData.linkedDevices.map((device) => ({
      device,
      latestRepairOrder: getLatestRepairOrderForDevice(recordData.repairOrders, device.id),
    }));
  }, [recordData]);

  if (isLoading) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <LoadingState
          title="Loading customer record"
          description="Fetching subject identity and linked assets from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <ErrorState title="Customer could not be loaded" description={error} />
        <Link className="button-link" to="/customers">Back to Customers</Link>
      </section>
    );
  }

  if (!customer) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <EmptyState
          title="Customer not found"
          description={`No customer with ID ${id} exists in the backend.`}
        />
        <Link className="button-link" to="/customers">Back to Customers</Link>
      </section>
    );
  }

  return (
    <section className="customer-record-page">
      <header className="customer-record-header">
        <div>
          <h1>Customer Record</h1>
          <span className="record-id-pill">
            <span aria-hidden="true">▣</span>
            {formatCustomerRecordId(customer.id)}
          </span>
        </div>

        <div className="record-detail-actions">
          <Link className="record-action" to={`/customers/${customer.id}/edit`}>
            <span aria-hidden="true">✎</span>
            Edit Record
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

      <div className="customer-record-grid">
        <aside className="customer-record-sidebar" aria-label="Customer identity and communication details">
          <section className="record-module record-module--identity">
            <span className="record-module__corner" aria-hidden="true">◌</span>
            <h2>Subject Identity</h2>

            <div className="record-field-stack">
              <div className="record-field">
                <span className="record-field__label">Full Name</span>
                <strong>{customer.name} {customer.surname}</strong>
              </div>

              <div className="record-field">
                <span className="record-field__label">Subject ID</span>
                <code>{formatSubjectCode(customer)}</code>
              </div>

              <div className="record-field">
                <span className="record-field__label">Registration Source</span>
                <span>Backend Registry [LIVE]</span>
              </div>

              <div className="record-field">
                <span className="record-field__label">Account Status</span>
                <span className="record-state-badge record-state-badge--active">
                  <span aria-hidden="true">◎</span>
                  Active
                </span>
              </div>
            </div>
          </section>

          <section className="record-module record-module--communication">
            <h2>Communication Channel</h2>

            <div className="communication-list">
              <a className="communication-item" href={`mailto:${customer.email}`}>
                <span className="communication-item__icon" aria-hidden="true">@</span>
                <span>
                  <span className="record-field__label">Secure Email</span>
                  <strong>{customer.email}</strong>
                </span>
              </a>

              <a className="communication-item" href={`tel:${customer.phone}`}>
                <span className="communication-item__icon" aria-hidden="true">☎</span>
                <span>
                  <span className="record-field__label">Secure Phone Line</span>
                  <strong>{customer.phone}</strong>
                </span>
              </a>
            </div>
          </section>
        </aside>

        <div className="customer-record-main">
          <section className="record-module record-module--assets">
            <header className="linked-assets-header">
              <h2>
                <span aria-hidden="true">▣</span>
                Linked Assets
              </h2>
              <Link
                className="registry-primary-action registry-primary-action--small"
                to={`/devices/new?customerId=${customer.id}`}
              >
                <span aria-hidden="true">+</span>
                Register Device
              </Link>
            </header>

            {linkedAssets.length > 0 ? (
              <div className="linked-assets-table-scroll">
                <table className="linked-assets-table">
                  <thead>
                    <tr>
                      <th>Asset ID</th>
                      <th>Type / Model</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {linkedAssets.map(({ device, latestRepairOrder }) => (
                      <tr key={device.id}>
                        <td>{formatDeviceRecordId(device.id)}</td>
                        <td>
                          <strong>{device.brand} {device.model}</strong>
                          <span>{device.type}</span>
                        </td>
                        <td>
                          {latestRepairOrder ? (
                            <StatusBadge status={latestRepairOrder.status} />
                          ) : (
                            <span className="record-state-badge record-state-badge--registered">
                              Registered
                            </span>
                          )}
                        </td>
                        <td>
                          <Link
                            className="linked-assets-action"
                            to={`/devices/${device.id}`}
                            aria-label={`Open device ${device.id}`}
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
              <p className="linked-assets-empty">No linked devices found for this customer.</p>
            )}
          </section>
        </div>
      </div>

      {isDeleteDialogOpen && (
        <div className="confirm-dialog__backdrop" role="presentation">
          <div
            className="confirm-dialog confirm-dialog--record"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-customer-title"
          >
            <p className="confirm-dialog__eyebrow">Critical Action</p>
            <h2 id="delete-customer-title">Purge Customer Record</h2>
            <p>
              You are about to permanently delete <strong>{formatCustomerRecordId(customer.id)}</strong> from FixDesk.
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
    if (!customer || deleteConfirmation !== purgeCode) return;

    try {
      setIsDeleting(true);
      await deleteCustomer(customer.id);
      navigate("/customers");
    } catch {
      setError("The customer could not be deleted. Please try again.");
      setIsDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  }
}
