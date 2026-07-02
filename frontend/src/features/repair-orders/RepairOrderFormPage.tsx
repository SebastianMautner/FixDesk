import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getCustomers } from "../customers/CustomerApi";
import { getDevices } from "../devices/DeviceApi";
import { parseLinks } from "../../shared/api/httpClient";
import { ErrorState } from "../../shared/components/ErrorState";
import { FormActions } from "../../shared/components/FormActions";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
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

function getDeviceLabel(device: Device) {
  return `#${device.id} — ${device.brand} ${device.model} (${device.serialNumber})`;
}

function getCustomerLabel(customer: Customer) {
  return `#${customer.id} — ${customer.surname} ${customer.name}`;
}

/**
 * Shows the repair order form page for creating or editing repair jobs.
 * Customer and device values are selected from backend-loaded records, so invalid IDs cannot be entered manually.
 */
export function RepairOrderFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [repairOrder, setRepairOrder] = useState<OrderInput>(createEmptyRepairOrder);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [nextCustomersUrl, setNextCustomersUrl] = useState<string | null>(null);
  const [nextDevicesUrl, setNextDevicesUrl] = useState<string | null>(null);
  const [etag, setEtag] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const availableDevices = useMemo(() => {
    if (repairOrder.customerId < 1) {
      return [];
    }

    return devices.filter((device) => device.customerId === repairOrder.customerId);
  }, [devices, repairOrder.customerId]);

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

      setCustomers(customerResponse.data);
      setDevices(deviceResponse.data);
      setNextCustomersUrl(customerLinks.next ?? null);
      setNextDevicesUrl(deviceLinks.next ?? null);

      if (id) {
        const orderResponse = await getOrder(repairOrderId);
        const order = orderResponse.data;

        setRepairOrder({
          customerId: order.customerId,
          deviceId: order.deviceId,
          issueNotes: order.issueNotes,
          receivedAt: order.receivedAt,
          completion: order.completion ?? order.completedAt,
          costEstimation: order.costEstimation,
          finalCost: order.finalCost,
          status: order.status,
        });
        setEtag(orderResponse.etag ?? undefined);
      } else {
        setRepairOrder(createEmptyRepairOrder());
        setEtag(undefined);
      }
    } catch {
      setError("The required backend data could not be loaded. Check whether the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadInitialData();
  }, [loadInitialData]);

  return (
    <section>
      <PageHeader
        title={isEditMode ? "Edit Repair Order" : "Create Repair Order"}
      />

      {isLoading ? (
        <LoadingState
          title="Loading repair order form"
          description="Fetching customers, devices, and repair order data from the backend."
        />
      ) : null}

      {!isLoading && error ? (
        <ErrorState title="Repair order form error" description={error} />
      ) : null}

      {!isLoading ? (
        <form onSubmit={handleSubmit}>
          <label>
            Customer
            <div className="customer-select">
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
                  Load more customers
                </button>
              ) : null}
            </div>
          </label>

          <label>
            Device
            <div className="customer-select">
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
                  Load more devices
                </button>
              ) : null}
            </div>
          </label>

          {repairOrder.customerId > 0 && availableDevices.length === 0 ? (
            <p className="form-hint">
              No loaded devices belong to this customer yet. Create a device first or load more devices.
            </p>
          ) : null}

          <label>
            Issue Notes
            <textarea
              name="issueNotes"
              value={repairOrder.issueNotes}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Received At
            <input
              type="date"
              name="receivedAt"
              value={repairOrder.receivedAt}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Completed At
            <input
              type="date"
              name="completion"
              value={repairOrder.completion ?? ""}
              onChange={handleChange}
            />
          </label>

          <label>
            Cost Estimation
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

          <label>
            Final Cost
            <input
              type="number"
              name="finalCost"
              value={repairOrder.finalCost ?? ""}
              min="0"
              step="0.01"
              onChange={handleChange}
            />
          </label>

          <label>
            Status
            <select
              name="status"
              value={repairOrder.status}
              onChange={handleChange}
              required
            >
              <option value={OrderStatus.RECEIVED}>RECEIVED</option>
              <option value={OrderStatus.IN_REPAIR}>IN_REPAIR</option>
              <option value={OrderStatus.WAITING_FOR_PARTS}>
                WAITING_FOR_PARTS
              </option>
              <option value={OrderStatus.CANCELLED}>CANCELLED</option>
              <option value={OrderStatus.COMPLETED}>COMPLETED</option>
            </select>
          </label>

          <FormActions
            submitLabel="Save Repair Order"
            cancelTo="/repair-orders"
          />
        </form>
      ) : null}
    </section>
  );

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;

    if (name === "customerId") {
      const customerId = Number(value);
      const selectedDevice = devices.find(
        (device) => device.id === repairOrder.deviceId,
      );

      setRepairOrder({
        ...repairOrder,
        customerId,
        deviceId: selectedDevice?.customerId === customerId
          ? repairOrder.deviceId
          : -1,
      });
      return;
    }

    if (name === "deviceId") {
      setRepairOrder({
        ...repairOrder,
        deviceId: Number(value),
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

    const selectedCustomer = customers.find(
      (customer) => customer.id === repairOrder.customerId,
    );
    const selectedDevice = devices.find(
      (device) => device.id === repairOrder.deviceId,
    );

    if (!selectedCustomer) {
      setError("Please select an existing customer before saving the repair order.");
      return;
    }

    if (!selectedDevice) {
      setError("Please select an existing device before saving the repair order.");
      return;
    }

    if (selectedDevice.customerId !== selectedCustomer.id) {
      setError("Please select a device that belongs to the selected customer.");
      return;
    }

    try {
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
    }
  }

  async function loadMoreCustomers() {
    if (!nextCustomersUrl) return;

    try {
      const response = await getCustomers(nextCustomersUrl);
      const links = parseLinks(response.headers.get("Link"));

      setCustomers((currentCustomers) => [
        ...currentCustomers,
        ...response.data,
      ]);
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

      setDevices((currentDevices) => [
        ...currentDevices,
        ...response.data,
      ]);
      setNextDevicesUrl(links.next ?? null);
    } catch {
      setError("More devices could not be loaded.");
    }
  }
}
