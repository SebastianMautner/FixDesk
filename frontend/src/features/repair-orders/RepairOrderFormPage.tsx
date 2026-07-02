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

function getDeviceLabel(device: Device) {
  return `${formatDeviceCode(device.id)} — ${device.brand} ${device.model} (${device.serialNumber})`;
}

function getCustomerLabel(customer: Customer) {
  return `${formatCustomerCode(customer.id)} — ${customer.surname}, ${customer.name}`;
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

/**
 * Shows the repair order form page for creating or editing repair jobs.
 * The form only exposes fields supported by the current backend model and can
 * preselect both the customer and device when opened from a device record.
 */
export function RepairOrderFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [repairOrder, setRepairOrder] = useState<OrderInput>(createEmptyRepairOrder);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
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
        <div className="record-module record-module--form repair-order-form-module">
          <div className="device-form-module-header repair-order-form-module-header">
            <div>
              <h2>{isEditMode ? "Ticket Data" : "Service Queue Entry"}</h2>
              <p>Register customer, hardware target, status, dates, notes, and cost fields.</p>
            </div>
            <span>{isEditMode ? "MODE: UPDATE" : "MODE: INTAKE"}</span>
          </div>

          <div className="device-form-section">
            <span>01</span>
            <fieldset className="device-form-section__fields">
              <legend>Entity Selection</legend>

              <div className="customer-record-form-fields customer-record-form-fields--two">
                <label className="record-form-field">
                  Customer
                  <div className="repair-order-select-stack">
                    <select
                      name="customerId"
                      value={repairOrder.customerId}
                      onChange={handleChange}
                      required
                    >
                      <option value={-1} disabled>
                        Select an existing customer
                      </option>

                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {getCustomerLabel(customer)}
                        </option>
                      ))}
                    </select>

                    {nextCustomersUrl ? (
                      <button type="button" onClick={loadMoreCustomers}>
                        Load More Customers
                      </button>
                    ) : null}
                  </div>
                </label>

                <label className="record-form-field">
                  Associated Device
                  <div className="repair-order-select-stack">
                    <select
                      name="deviceId"
                      value={repairOrder.deviceId}
                      onChange={handleChange}
                      required
                      disabled={repairOrder.customerId < 1}
                    >
                      <option value={-1} disabled>
                        {repairOrder.customerId < 1
                          ? "Select a customer first"
                          : "Select an existing device"}
                      </option>

                      {availableDevices.map((device) => (
                        <option key={device.id} value={device.id}>
                          {getDeviceLabel(device)}
                        </option>
                      ))}
                    </select>

                    {nextDevicesUrl ? (
                      <button type="button" onClick={loadMoreDevices}>
                        Load More Devices
                      </button>
                    ) : null}
                  </div>
                </label>
              </div>

              {selectedCustomer && selectedDevice ? (
                <div className="repair-order-target-summary">
                  <span>Selected Target</span>
                  <strong>
                    {selectedCustomer.name} {selectedCustomer.surname}
                  </strong>
                  <small>
                    {formatDeviceCode(selectedDevice.id)} // {selectedDevice.brand} {selectedDevice.model}
                  </small>
                </div>
              ) : null}

              {repairOrder.customerId > 0 && availableDevices.length === 0 ? (
                <p className="repair-order-form-hint">
                  No loaded devices belong to this customer yet. Create a device first or load more devices.
                </p>
              ) : null}
            </fieldset>
          </div>

          <div className="device-form-section">
            <span>02</span>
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
                Abort Ticket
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
      </form>
    </section>
  );

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;

    if (name === "customerId") {
      const customerId = Number(value);
      const currentlySelectedDevice = devices.find(
        (device) => device.id === repairOrder.deviceId,
      );

      setRepairOrder({
        ...repairOrder,
        customerId,
        deviceId: currentlySelectedDevice?.customerId === customerId
          ? repairOrder.deviceId
          : -1,
      });
      return;
    }

    if (name === "deviceId") {
      const deviceId = Number(value);
      const chosenDevice = devices.find((device) => device.id === deviceId);

      setRepairOrder({
        ...repairOrder,
        deviceId,
        customerId: chosenDevice?.customerId ?? repairOrder.customerId,
      });
      return;
    }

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
