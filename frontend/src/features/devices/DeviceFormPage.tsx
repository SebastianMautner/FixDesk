import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCustomers } from "../customers/CustomerApi";
import { parseLinks } from "../../shared/api/httpClient";
import { ErrorState } from "../../shared/components/ErrorState";
import { FormActions } from "../../shared/components/FormActions";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
import type { Customer } from "../../shared/types";
import {
  createDevice,
  getDevice,
  updateDevice,
  type DeviceInput,
} from "./DeviceApi";

const emptyDevice: DeviceInput = {
  serialNumber: "",
  type: "",
  brand: "",
  model: "",
  notes: "",
  customerId: -1,
};

/**
 * Shows the device form page for creating or editing registered device records.
 */
export function DeviceFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [device, setDevice] = useState<DeviceInput>(emptyDevice);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [nextCustomersUrl, setNextCustomersUrl] = useState<string | null>(null);
  const [etag, setEtag] = useState<string>();
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [error, setError] = useState<string | null>(null);

  const loadInitialData = useCallback(async () => {
    const deviceId = Number(id);

    if (id && Number.isNaN(deviceId)) {
      setError("The device ID in the URL is invalid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const customerResponse = await getCustomers();
      const customerLinks = parseLinks(customerResponse.headers.get("Link"));

      setCustomers(customerResponse.data);
      setNextCustomersUrl(customerLinks.next ?? null);

      if (id) {
        const deviceResponse = await getDevice(deviceId);

        setDevice({
          serialNumber: deviceResponse.data.serialNumber,
          type: deviceResponse.data.type,
          brand: deviceResponse.data.brand,
          model: deviceResponse.data.model,
          notes: deviceResponse.data.notes,
          customerId: deviceResponse.data.customerId,
        });
        setEtag(deviceResponse.etag ?? undefined);
      } else {
        setDevice(emptyDevice);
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
      <PageHeader title={isEditMode ? "Edit Device" : "Create Device"} />

      {isLoading && (
        <LoadingState
          title="Loading device form"
          description="Fetching the required device and customer data."
        />
      )}

      {!isLoading && error && (
        <ErrorState title="Device form error" description={error} />
      )}

      {!isLoading && (
        <form onSubmit={handleSubmit}>
          <label>
            Customer
            <div className="customer-select">
              <select
                name="customerId"
                value={device.customerId}
                onChange={handleChange}
                required
              >
                <option value={-1} disabled>
                  Select a customer
                </option>

                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.surname} {customer.name}
                  </option>
                ))}
              </select>

              {nextCustomersUrl && (
                <button type="button" onClick={loadMoreCustomers}>
                  Load more customers
                </button>
              )}
            </div>
          </label>

          <label>
            Serial Number
            <input
              type="text"
              name="serialNumber"
              value={device.serialNumber}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Type
            <input
              type="text"
              name="type"
              value={device.type}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Brand
            <input
              type="text"
              name="brand"
              value={device.brand}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Model
            <input
              type="text"
              name="model"
              value={device.model}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Notes
            <textarea
              name="notes"
              value={device.notes}
              onChange={handleChange}
            />
          </label>

          <FormActions submitLabel="Save Device" cancelTo="/devices" />
        </form>
      )}
    </section>
  );


  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;

    setDevice({
      ...device,
      [name]: name === "customerId" ? Number(value) : value,
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (device.customerId < 0) {
      setError("Please select an existing customer before saving the device.");
      return;
    }

    try {
      setError(null);

      if (isEditMode) {
        await updateDevice(Number(id), device, etag ?? "");
        navigate(`/devices/${id}`);
      } else {
        const response = await createDevice(device);
        const location = response.headers.get("Location");

        if (location) {
          const url = new URL(location, window.location.origin);
          const createdId = url.pathname.split("/").pop();

          navigate(createdId ? `/devices/${createdId}` : "/devices");
        } else {
          navigate("/devices");
        }
      }
    } catch {
      setError("The device could not be saved. Please check the input and try again.");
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
}
