import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { getCustomer, getCustomers } from "../customers/CustomerApi";
import { getDevice, getDevices } from "../devices/DeviceApi";
import { parseLinks } from "../../shared/api/httpClient";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import {
  OrderStatus,
  type Customer,
  type Device,
} from "../../shared/types";
import {
  createOrder,
  getOrder,
  updateOrder,
  type OrderInput,
} from "./RepairOrderApi";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyRepairOrder(): OrderInput {
  return {
    customerId: -1,
    deviceId: -1,
    issueNotes: "",
    receivedAt: todayIsoDate(),
    completion: undefined,
    costEstimation: 0,
    finalCost: undefined,
    status: OrderStatus.RECEIVED,
  };
}

function parseOptionalId(value: string | null) {
  if (!value) return null;

  const parsedId = Number(value);

  return Number.isNaN(parsedId) || parsedId < 1 ? null : parsedId;
}

function formatRepairOrderCode(repairOrderId: string | undefined) {
  if (!repairOrderId) return "#RO-NEW";

  return `#RO-${repairOrderId.padStart(4, "0")}`;
}

function formatDeviceCode(deviceId: number) {
  return `#DEV-${deviceId.toString().padStart(4, "0")}`;
}

function formatCustomerCode(customerId: number) {
  return `#CUST-${customerId.toString().padStart(4, "0")}`;
}

function mergeCustomers(
  baseCustomers: Customer[],
  customerToEnsure: Customer | null,
) {
  if (!customerToEnsure) return baseCustomers;

  const isAlreadyLoaded = baseCustomers.some(
    (customer) => customer.id === customerToEnsure.id,
  );

  return isAlreadyLoaded ? baseCustomers : [customerToEnsure, ...baseCustomers];
}

function mergeDevices(
  baseDevices: Device[],
  deviceToEnsure: Device | null,
) {
  if (!deviceToEnsure) return baseDevices;

  const isAlreadyLoaded = baseDevices.some(
    (device) => device.id === deviceToEnsure.id,
  );

  return isAlreadyLoaded ? baseDevices : [deviceToEnsure, ...baseDevices];
}

function customerMatchesSearch(customer: Customer, searchTerm: string) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (!normalizedSearchTerm) return true;

  return [
    customer.id.toString(),
    formatCustomerCode(customer.id),
    customer.name,
    customer.surname,
    customer.email,
    customer.phone,
  ].some((value) => value.toLowerCase().includes(normalizedSearchTerm));
}

function deviceMatchesSearch(device: Device, searchTerm: string) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (!normalizedSearchTerm) return true;

  return [
    device.id.toString(),
    formatDeviceCode(device.id),
    device.serialNumber,
    device.type,
    device.brand,
    device.model,
    device.notes,
  ].some((value) => value.toLowerCase().includes(normalizedSearchTerm));
}

/**
 * Shows the repair order form page for creating or editing repair jobs.
 * Customer and device selection use searchable archive lists instead of large
 * dropdowns, while the saved payload still only contains backend-supported fields.
 */
export function RepairOrderFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [repairOrder, setRepairOrder] = useState<OrderInput>(createEmptyRepairOrder);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [deviceSearch, setDeviceSearch] = useState("");
  const [nextCustomersUrl, setNextCustomersUrl] = useState<string | null>(null);
  const [nextDevicesUrl, setNextDevicesUrl] = useState<string | null>(null);
  const [etag, setEtag] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const preselectedCustomerId = parseOptionalId(searchParams.get("customerId"));
  const preselectedDeviceId = parseOptionalId(searchParams.get("deviceId"));

  const cancelTo = useMemo(() => {
    if (isEditMode) {
      return `/repair-orders/${id}`;
    }

    if (preselectedDeviceId !== null) {
      return `/devices/${preselectedDeviceId}`;
    }

    if (preselectedCustomerId !== null) {
      return `/customers/${preselectedCustomerId}`;
    }

    return "/repair-orders";
  }, [id, isEditMode, preselectedCustomerId, preselectedDeviceId]);

  const availableDevices = useMemo(() => {
    if (repairOrder.customerId < 1) {
      return [];
    }

    return devices.filter((device) => device.customerId === repairOrder.customerId);
  }, [devices, repairOrder.customerId]);

  const filteredCustomers = useMemo(
    () => customers.filter((customer) => customerMatchesSearch(customer, customerSearch)),
    [customers, customerSearch],
  );

  const filteredDevices = useMemo(
    () => availableDevices.filter((device) => deviceMatchesSearch(device, deviceSearch)),
    [availableDevices, deviceSearch],
  );

  const selectedCustomer = customers.find(
    (customer) => customer.id === repairOrder.customerId,
  );
  const selectedDevice = devices.find(
    (device) => device.id === repairOrder.deviceId,
  );

  const loadInitialData = useCallback(async () => {
    const repairOrderId = Number(id);

    if (id && Number.isNaN(repairOrderId)) {
      setError("The repair order ID in the URL is invalid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const [customerResponse, deviceResponse] = await Promise.all([
        getCustomers("/customers?size=100"),
        getDevices("/devices?size=100"),
      ]);
      const customerLinks = parseLinks(customerResponse.headers.get("Link"));
      const deviceLinks = parseLinks(deviceResponse.headers.get("Link"));
      let ensuredCustomer: Customer | null = null;
      let ensuredDevice: Device | null = null;
      let selectedCustomerId = preselectedCustomerId;
      let selectedDeviceId = preselectedDeviceId;
      let loadedOrder: OrderInput | null = null;

      if (id) {
        const orderResponse = await getOrder(repairOrderId);
        const order = orderResponse.data;

        loadedOrder = {
          customerId: order.customerId,
          deviceId: order.deviceId,
          issueNotes: order.issueNotes,
          receivedAt: order.receivedAt,
          completion: order.completion ?? order.completedAt,
          costEstimation: order.costEstimation,
          finalCost: order.finalCost,
          status: order.status,
        };
        selectedCustomerId = order.customerId;
        selectedDeviceId = order.deviceId;
        setEtag(orderResponse.etag ?? undefined);
      } else {
        setEtag(undefined);
      }

      if (selectedDeviceId !== null) {
        const selectedDeviceAlreadyLoaded = deviceResponse.data.some(
          (device) => device.id === selectedDeviceId,
        );

        if (!selectedDeviceAlreadyLoaded) {
          const selectedDeviceResponse = await getDevice(selectedDeviceId);
          ensuredDevice = selectedDeviceResponse.data;
        } else {
          ensuredDevice = deviceResponse.data.find(
            (device) => device.id === selectedDeviceId,
          ) ?? null;
        }

        if (ensuredDevice) {
          selectedCustomerId = ensuredDevice.customerId;
        }
      }

      if (selectedCustomerId !== null) {
        const selectedCustomerAlreadyLoaded = customerResponse.data.some(
          (customer) => customer.id === selectedCustomerId,
        );

        if (!selectedCustomerAlreadyLoaded) {
          const selectedCustomerResponse = await getCustomer(selectedCustomerId);
          ensuredCustomer = selectedCustomerResponse.data;
        }
      }

      setCustomers(mergeCustomers(customerResponse.data, ensuredCustomer));
      setDevices(mergeDevices(deviceResponse.data, ensuredDevice));
      setNextCustomersUrl(customerLinks.next ?? null);
      setNextDevicesUrl(deviceLinks.next ?? null);

      if (loadedOrder) {
        setRepairOrder(loadedOrder);
      } else {
        setRepairOrder({
          ...createEmptyRepairOrder(),
          customerId: selectedCustomerId ?? -1,
          deviceId: selectedDeviceId ?? -1,
        });
      }
    } catch {
      setError("The required backend data could not be loaded. Check whether the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id, preselectedCustomerId, preselectedDeviceId]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadInitialData();
  }, [loadInitialData]);

  if (isLoading) {
    return (
      <section className="customer-record-page repair-order-form-page customer-record-page--state">
        <LoadingState
          title="Loading service ticket form"
          description="Fetching customer, device, and repair order data from the backend."
        />
      </section>
    );
  }

  return (
    <section className="customer-record-page repair-order-form-page">
      <header className="customer-record-header repair-order-form-header">
        <div>
          <p className="record-access-line">
            <span aria-hidden="true" />
            {isEditMode ? "Service Queue Update" : "Service Queue Entry"}
          </p>
          <h1>{isEditMode ? "Update Service Ticket" : "Open Service Ticket"}</h1>
          <p className="repair-order-form-ticket-id">
            {isEditMode ? formatRepairOrderCode(id) : "#RO-NEW"}
          </p>
        </div>
      </header>

      {error && <ErrorState title="Repair order form error" description={error} />}

      <form className="device-record-form repair-order-record-form" onSubmit={handleSubmit}>
        <div className="repair-order-record-form-grid">
          <aside className="repair-order-picker-column" aria-label="Service target selection">
            <section className="record-module device-customer-link-module repair-order-picker-module">
              <div className="record-module__header">
                <h2>Customer Link</h2>
              </div>

              <label className="device-customer-search">
                Select Customer Entry
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(event) => setCustomerSearch(event.target.value)}
                  placeholder="Search customer archive..."
                />
              </label>

              {selectedCustomer && (
                <div className="selected-customer-panel">
                  <span>Selected Customer</span>
                  <strong>
                    {selectedCustomer.surname}, {selectedCustomer.name}
                  </strong>
                  <small>{formatCustomerCode(selectedCustomer.id)}</small>
                </div>
              )}

              <div
                className="device-customer-scroll-list repair-order-picker-list"
                role="listbox"
                aria-label="Customer archive entries"
              >
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer) => {
                    const isSelected = customer.id === repairOrder.customerId;

                    return (
                      <button
                        key={customer.id}
                        type="button"
                        className={isSelected
                          ? "device-customer-entry device-customer-entry--selected"
                          : "device-customer-entry"}
                        onClick={() => selectCustomer(customer.id)}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <span>{formatCustomerCode(customer.id)}</span>
                        <strong>{customer.surname}, {customer.name}</strong>
                        <small>{customer.email}</small>
                      </button>
                    );
                  })
                ) : (
                  <p className="device-customer-empty">No loaded customers match this query.</p>
                )}
              </div>

              <div className="device-customer-actions">
                {nextCustomersUrl && (
                  <button type="button" onClick={loadMoreCustomers}>
                    Load More Customers
                  </button>
                )}

                <Link to="/customers/new">New Customer Record</Link>
              </div>
            </section>

            <section className="record-module device-customer-link-module repair-order-picker-module">
              <div className="record-module__header">
                <h2>Device Link</h2>
              </div>

              <label className="device-customer-search">
                Select Device Entry
                <input
                  type="search"
                  value={deviceSearch}
                  onChange={(event) => setDeviceSearch(event.target.value)}
                  placeholder={repairOrder.customerId < 1
                    ? "Select customer first..."
                    : "Search device archive..."}
                  disabled={repairOrder.customerId < 1}
                />
              </label>

              {selectedDevice && (
                <div className="selected-customer-panel">
                  <span>Selected Device</span>
                  <strong>
                    {selectedDevice.brand} {selectedDevice.model}
                  </strong>
                  <small>{formatDeviceCode(selectedDevice.id)} // {selectedDevice.serialNumber}</small>
                </div>
              )}

              <div
                className="device-customer-scroll-list repair-order-picker-list"
                role="listbox"
                aria-label="Device archive entries"
              >
                {repairOrder.customerId < 1 ? (
                  <p className="device-customer-empty">Select a customer to show matching devices.</p>
                ) : filteredDevices.length > 0 ? (
                  filteredDevices.map((device) => {
                    const isSelected = device.id === repairOrder.deviceId;

                    return (
                      <button
                        key={device.id}
                        type="button"
                        className={isSelected
                          ? "device-customer-entry device-customer-entry--selected"
                          : "device-customer-entry"}
                        onClick={() => selectDevice(device)}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <span>{formatDeviceCode(device.id)}</span>
                        <strong>{device.brand} {device.model}</strong>
                        <small>{device.type} // {device.serialNumber}</small>
                      </button>
                    );
                  })
                ) : (
                  <p className="device-customer-empty">No loaded devices match this customer and query.</p>
                )}
              </div>

              <div className="device-customer-actions">
                {nextDevicesUrl && (
                  <button type="button" onClick={loadMoreDevices}>
                    Load More Devices
                  </button>
                )}

                <Link to={repairOrder.customerId > 0
                  ? `/devices/new?customerId=${repairOrder.customerId}`
                  : "/devices/new"}
                >
                  New Device Record
                </Link>
              </div>
            </section>
          </aside>

          <div className="record-module record-module--form repair-order-form-module">
            <div className="device-form-module-header repair-order-form-module-header">
              <div>
                <h2>{isEditMode ? "Ticket Data" : "Service Queue Entry"}</h2>
                <p>Register hardware target, status, dates, notes, and cost fields.</p>
              </div>
              <span>{isEditMode ? "MODE: UPDATE" : "MODE: INTAKE"}</span>
            </div>

            <div className="device-form-section">
              <span>01</span>
              <fieldset className="device-form-section__fields">
                <legend>Diagnostic Data</legend>

                <label className="record-form-field">
                  Initial Issue Report
                  <textarea
                    name="issueNotes"
                    value={repairOrder.issueNotes}
                    onChange={handleChange}
                    placeholder="Enter repair intake notes..."
                    required
                  />
                </label>
              </fieldset>
            </div>

            <div className="device-form-section">
              <span>02</span>
              <fieldset className="device-form-section__fields">
                <legend>Timeline</legend>

                <div className="customer-record-form-fields customer-record-form-fields--two">
                  <label className="record-form-field">
                    Received Date
                    <input
                      type="date"
                      name="receivedAt"
                      value={repairOrder.receivedAt}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label className="record-form-field">
                    Completed Date
                    <input
                      type="date"
                      name="completion"
                      value={repairOrder.completion ?? ""}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              </fieldset>
            </div>

            <div className="device-form-section">
              <span>03</span>
              <fieldset className="device-form-section__fields">
                <legend>State &amp; Cost</legend>

                <div className="customer-record-form-fields customer-record-form-fields--three">
                  <label className="record-form-field">
                    Ticket Status
                    <select
                      name="status"
                      value={repairOrder.status}
                      onChange={handleChange}
                      required
                    >
                      <option value={OrderStatus.RECEIVED}>RECEIVED</option>
                      <option value={OrderStatus.IN_REPAIR}>IN_REPAIR</option>
                      <option value={OrderStatus.WAITING_FOR_PARTS}>WAITING_FOR_PARTS</option>
                      <option value={OrderStatus.CANCELLED}>CANCELLED</option>
                      <option value={OrderStatus.COMPLETED}>COMPLETED</option>
                    </select>
                  </label>

                  <label className="record-form-field">
                    Cost Estimate
                    <input
                      type="number"
                      name="costEstimation"
                      value={repairOrder.costEstimation}
                      min="0"
                      step="0.01"
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label className="record-form-field">
                    Final Cost
                    <input
                      type="number"
                      name="finalCost"
                      value={repairOrder.finalCost ?? ""}
                      min="0"
                      step="0.01"
                      onChange={handleChange}
                      placeholder="Optional"
                    />
                  </label>
                </div>
              </fieldset>
            </div>

            <div className="record-form-actions">
              <div className="record-form-ready">
                <span />
                {repairOrder.customerId > 0 && repairOrder.deviceId > 0
                  ? "Ready for service queue"
                  : "Target selection required"}
              </div>

              <div className="actions record-form-action-buttons">
                <Link className="button-link" to={cancelTo}>
                  Cancel
                </Link>
                <button
                  className="record-action--primary"
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving
                    ? "Saving..."
                    : isEditMode
                      ? "Save Ticket"
                      : "Initiate Repair"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  );

  function selectCustomer(customerId: number) {
    setRepairOrder((currentRepairOrder) => {
      const currentlySelectedDevice = devices.find(
        (device) => device.id === currentRepairOrder.deviceId,
      );

      return {
        ...currentRepairOrder,
        customerId,
        deviceId: currentlySelectedDevice?.customerId === customerId
          ? currentRepairOrder.deviceId
          : -1,
      };
    });
    setDeviceSearch("");
  }

  function selectDevice(device: Device) {
    setRepairOrder((currentRepairOrder) => ({
      ...currentRepairOrder,
      customerId: device.customerId,
      deviceId: device.id,
    }));
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;

    if (name === "costEstimation" || name === "finalCost") {
      setRepairOrder({
        ...repairOrder,
        [name]: value === "" ? undefined : Number(value),
      });
      return;
    }

    if (name === "completion") {
      setRepairOrder({
        ...repairOrder,
        completion: value === "" ? undefined : value,
      });
      return;
    }

    setRepairOrder({
      ...repairOrder,
      [name]: value,
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const customerToSave = customers.find(
      (customer) => customer.id === repairOrder.customerId,
    );
    const deviceToSave = devices.find(
      (device) => device.id === repairOrder.deviceId,
    );

    if (!customerToSave) {
      setError("Please select an existing customer before saving the repair order.");
      return;
    }

    if (!deviceToSave) {
      setError("Please select an existing device before saving the repair order.");
      return;
    }

    if (deviceToSave.customerId !== customerToSave.id) {
      setError("Please select a device that belongs to the selected customer.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      if (isEditMode) {
        await updateOrder(Number(id), repairOrder, etag ?? "");
        navigate(`/repair-orders/${id}`);
      } else {
        const response = await createOrder(repairOrder);
        const location = response.headers.get("Location");

        if (location) {
          const url = new URL(location, window.location.origin);
          const createdId = url.pathname.split("/").pop();

          navigate(createdId ? `/repair-orders/${createdId}` : "/repair-orders");
        } else {
          navigate("/repair-orders");
        }
      }
    } catch {
      setError("The repair order could not be saved. Please check the input and try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function loadMoreCustomers() {
    if (!nextCustomersUrl) return;

    try {
      const response = await getCustomers(nextCustomersUrl);
      const links = parseLinks(response.headers.get("Link"));

      setCustomers((currentCustomers) => {
        const knownCustomerIds = new Set(
          currentCustomers.map((customer) => customer.id),
        );
        const newCustomers = response.data.filter(
          (customer) => !knownCustomerIds.has(customer.id),
        );

        return [...currentCustomers, ...newCustomers];
      });
      setNextCustomersUrl(links.next ?? null);
    } catch {
      setError("More customers could not be loaded.");
    }
  }

  async function loadMoreDevices() {
    if (!nextDevicesUrl) return;

    try {
      const response = await getDevices(nextDevicesUrl);
      const links = parseLinks(response.headers.get("Link"));

      setDevices((currentDevices) => {
        const knownDeviceIds = new Set(
          currentDevices.map((device) => device.id),
        );
        const newDevices = response.data.filter(
          (device) => !knownDeviceIds.has(device.id),
        );

        return [...currentDevices, ...newDevices];
      });
      setNextDevicesUrl(links.next ?? null);
    } catch {
      setError("More devices could not be loaded.");
    }
  }
}
