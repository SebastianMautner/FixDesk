import { useNavigate, useParams } from "react-router-dom";
import { FormActions } from "../../shared/components/FormActions";
import { PageHeader } from "../../shared/components/PageHeader";
import { useEffect, useState } from "react";
import { createDevice, getDevice, updateDevice } from "./DeviceApi";
import { getCustomers } from "../customers/CustomerApi";
import type { Customer } from "../../shared/types";
import { parseLinks } from "../../shared/api/httpClient";

/**
 * Shows the device form page for creating or editing registered device records.
 */
export function DeviceFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [etag, setEtag] = useState<string>();
  const navigate = useNavigate();

  useEffect(() => {
      async function loadCustomers() {
        const response = await getCustomers();
        setCustomers(response.data);
        const links = parseLinks(response.headers.get("Link"));
        setNextCustomersUrl(links.next ?? null);
      }
      loadCustomers();
      if (!id) return;
      
      async function loadDevice() {
          const response = await getDevice(Number(id));
          
  
          setDevice(response.data);
          setEtag(response.etag ?? undefined); 
      }
  
      


      loadDevice();
    }, [id]);

    const [device, setDevice] = useState({
      serialNumber: "",
      type: "",
      brand: "",
      model: "",
      notes: "",
      customerId: -1
    });
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [nextCustomersUrl, setNextCustomersUrl] = useState<string | null>(null);

    
  return (
    <section>
      <PageHeader title={isEditMode ? "Edit Device" : "Create Device"}/>

      <form onSubmit={handleSubmit}>
        <label>
          Customer ID
          <div className="customer-select">
            <select
              name="customerId"
              value={device.customerId}
              onChange={handleChange}>
              <option value={-1} disabled>Select a customer</option>

              {customers.map(customer => (
                <option
                  key={customer.id}
                  value={customer.id}>
                  {customer.surname} {customer.name}
                </option>
              ))}
            </select>
            {nextCustomersUrl && (
                      <button
                          type="button"
                          onClick={loadMoreCustomers}>
                          Load more customers
                      </button>)}
          </div>
        </label>

        <label>
          Serial Number
          <input type="text" name="serialNumber" value={device.serialNumber} onChange={handleChange}/>
        </label>

        <label>
          Type
          <input type="text" name="type" value={device.type} onChange={handleChange}/>
        </label>

        <label>
          Brand
          <input type="text" name="brand" value={device.brand} onChange={handleChange}/>
        </label>

        <label>
          Model
          <input type="text" name="model" value={device.model} onChange={handleChange}/>
        </label>

        <label>
          Notes
          <textarea name="notes" value={device.notes} onChange={handleChange}/>
        </label>

        <FormActions submitLabel="Save Device" cancelTo="/devices" />
      </form>
    </section>
  );

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;

    
    setDevice({
      ...device,
      [name]: name === "customerId" ? Number(value) : value
    });
  }

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();

    try {
      if (isEditMode) {
          await updateDevice(
          Number(id),
          device,
          etag === undefined ? "" : etag);
          navigate(`/devices/${id}`)
      } else {
        const response = await createDevice(device);
        const location = response.headers.get("Location");

        if (location) {
            const url = new URL(location);
            const id = url.pathname.split("/").pop();

            navigate(`/devices/${id}`);
        }
      }
    }
    catch (err) {
      console.error("Submit failed:", err);
    }
  }

  async function loadMoreCustomers() {
    if (!nextCustomersUrl) return;

    const url = new URL(nextCustomersUrl);
    const response = await getCustomers(
      url.pathname + url.search);
    const links = parseLinks(response.headers.get("Link"));

    setCustomers(current => [
      ...current,
      ...response.data,
    ]);

    setNextCustomersUrl(links.next ?? null);
  }
}