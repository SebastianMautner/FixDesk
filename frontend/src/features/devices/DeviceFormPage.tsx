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
import { parseLinks } from "../../shared/api/httpClient";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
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

function parseCustomerId(value: string | null) {
  if (!value) return null;

  const customerId = Number(value);

  return Number.isNaN(customerId) || customerId < 0 ? null : customerId;
}

function mergeCustomers(
  baseCustomers: Customer[],
  customerToEnsure: Customer | null,
) {
  if (!customerToEnsure) return baseCustomers;

  const customerAlreadyLoaded = baseCustomers.some(
    (customer) => customer.id === customerToEnsure.id,
  );

  return customerAlreadyLoaded
    ? baseCustomers
    : [customerToEnsure, ...baseCustomers];
}

function formatCustomerCode(customerId: number) {
  return `#CUST-${customerId.toString().padStart(4, "0")}`;
}

function formatDeviceCode(deviceId: string | undefined) {
  if (!deviceId) return "#DEV-NEW";

  return `#DEV-${deviceId.padStart(4, "0")}`;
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

/**
 * Shows the device form page for creating or editing registered device records.
 * The customer link is selected through a searchable customer archive list,
 * which also respects preselected customer IDs passed from customer detail pages.
 */
export function DeviceFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [device, setDevice] = useState<DeviceInput>(emptyDevice);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [nextCustomersUrl, setNextCustomersUrl] = useState<string | null>(null);
  const [etag, setEtag] = useState<string>();
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const preselectedCustomerId = parseCustomerId(searchParams.get("customerId"));
  const cancelTo = !isEditMode && preselectedCustomerId !== null
    ? `/customers/${preselectedCustomerId}`
    : "/devices";
  const selectedCustomer = customers.find(
    (customer) => customer.id === device.customerId,
  );
  const filteredCustomers = useMemo(
    () => customers.filter((customer) => customerMatchesSearch(customer, customerSearch)),
    [customers, customerSearch],
  );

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
      let ensuredCustomer: Customer | null = null;
      let loadedDevice: DeviceInput | null = null;

      if (id) {
        const deviceResponse = await getDevice(deviceId);
        loadedDevice = {
          serialNumber: deviceResponse.data.serialNumber,
          type: deviceResponse.data.type,
          brand: deviceResponse.data.brand,
          model: deviceResponse.data.model,
          notes: deviceResponse.data.notes,
          customerId: deviceResponse.data.customerId,
        };
        setEtag(deviceResponse.etag ?? undefined);

        const linkedCustomerAlreadyLoaded = customerResponse.data.some(
          (customer) => customer.id === deviceResponse.data.customerId,
        );

        if (!linkedCustomerAlreadyLoaded) {
          const linkedCustomerResponse = await getCustomer(deviceResponse.data.customerId);
          ensuredCustomer = linkedCustomerResponse.data;
        }
      } else if (preselectedCustomerId !== null) {
        const customerAlreadyLoaded = customerResponse.data.some(
          (customer) => customer.id === preselectedCustomerId,
        );

        if (!customerAlreadyLoaded) {
          const preselectedCustomerResponse = await getCustomer(preselectedCustomerId);
          ensuredCustomer = preselectedCustomerResponse.data;
        }
      }

      setCustomers(mergeCustomers(customerResponse.data, ensuredCustomer));
      setNextCustomersUrl(customerLinks.next ?? null);
      setDevice(
        loadedDevice ?? {
          ...emptyDevice,
          customerId: preselectedCustomerId ?? emptyDevice.customerId,
        },
      );

      if (!id) {
        setEtag(undefined);
      }
    } catch {
      setError("The required backend data could not be loaded. Check whether the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id, preselectedCustomerId]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadInitialData();
  }, [loadInitialData]);

  if (isLoading) {
    return (
      <section className="customer-record-page device-form-record-page">
        <LoadingState
          title="Loading device form"
          description="Fetching device and customer archive data."
        />
      </section>
    );
  }

  return (
    <section className="customer-record-page device-form-record-page">
      <header className="customer-record-header device-form-header">
        <div>
          <p className="record-access-line">
            <span />
            {isEditMode ? "Registry Access Level 3" : "Mode: Initial Archive"}
          </p>
          <h1>{isEditMode ? "Hardware Record Update" : "Hardware Archive Entry"}</h1>
          <p className="record-form-page-id">
            {formatDeviceCode(id)}
          </p>
        </div>
      </header>

      {error && <ErrorState title="Device form error" description={error} />}

      <form className="device-record-form" onSubmit={handleSubmit}>
        <div className="device-record-form-grid">
          <aside className="record-module device-customer-link-module">
            <div className="record-module__header">
              <h2>Ownership Link</h2>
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
                <span>Selected Binding</span>
                <strong>
                  {selectedCustomer.surname}, {selectedCustomer.name}
                </strong>
                <small>{formatCustomerCode(selectedCustomer.id)}</small>
              </div>
            )}

            <div
              className="device-customer-scroll-list"
              role="listbox"
              aria-label="Customer archive entries"
            >
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => {
                  const isSelected = customer.id === device.customerId;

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
          </aside>

          <div className="record-module record-module--form device-archive-form-module">
            <div className="device-form-module-header">
              <div>
                <h2>{isEditMode ? "Device Data" : "Hardware Archive Entry"}</h2>
                <p>Register device metadata and bind it to an existing customer record.</p>
              </div>
              <span>{isEditMode ? "MODE: UPDATE" : "MODE: INITIAL_ARCHIVE"}</span>
            </div>

            <div className="device-form-section">
              <span>01</span>
              <fieldset className="device-form-section__fields">
                <legend>Device Profile</legend>

                <div className="customer-record-form-fields customer-record-form-fields--two">
                  <label className="record-form-field">
                    Device Type
                    <input
                      type="text"
                      name="type"
                      value={device.type}
                      onChange={handleChange}
                      placeholder="Laptop, phone, tablet..."
                      required
                    />
                  </label>

                  <label className="record-form-field">
                    Brand
                    <input
                      type="text"
                      name="brand"
                      value={device.brand}
                      onChange={handleChange}
                      placeholder="Manufacturer"
                      required
                    />
                  </label>
                </div>

                <label className="record-form-field">
                  Model
                  <input
                    type="text"
                    name="model"
                    value={device.model}
                    onChange={handleChange}
                    placeholder="Model designation"
                    required
                  />
                </label>
              </fieldset>
            </div>

            <div className="device-form-section">
              <span>02</span>
              <fieldset className="device-form-section__fields">
                <legend>Identification Serial</legend>

                <label className="record-form-field">
                  Serial Number
                  <input
                    type="text"
                    name="serialNumber"
                    value={device.serialNumber}
                    onChange={handleChange}
                    placeholder="Serial number"
                    required
                  />
                </label>
              </fieldset>
            </div>

            <div className="device-form-section">
              <span>03</span>
              <fieldset className="device-form-section__fields">
                <legend>Diagnostic Notes</legend>

                <label className="record-form-field">
                  Notes
                  <textarea
                    name="notes"
                    value={device.notes}
                    onChange={handleChange}
                    placeholder="Optional repair intake notes..."
                  />
                </label>
              </fieldset>
            </div>

            <div className="record-form-actions">
              <div className="record-form-ready">
                <span />
                {device.customerId >= 0 ? "Ready for device archive" : "Customer binding required"}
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
                      ? "Save Device"
                      : "Archive Device"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  );

  function selectCustomer(customerId: number) {
    setDevice((currentDevice) => ({
      ...currentDevice,
      customerId,
    }));
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setDevice((currentDevice) => ({
      ...currentDevice,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (device.customerId < 0) {
      setError("Please select an existing customer before saving the device.");
      return;
    }

    try {
      setIsSaving(true);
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
}
