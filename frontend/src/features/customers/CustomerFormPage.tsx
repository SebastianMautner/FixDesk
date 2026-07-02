import { useParams, useNavigate } from "react-router-dom";
import { FormActions } from "../../shared/components/FormActions";
import { PageHeader } from "../../shared/components/PageHeader";
import { useEffect, useState } from "react";
import { createCustomer, getCustomer, updateCustomer } from "./CustomerApi";

/**
 * Shows the customer form page for creating or editing customer records.
 */
export function CustomerFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [customer, setCustomer] = useState({
    surname: "",
    name: "",
    email: "",
    phone: "",
  });
  const [etag, setEtag] = useState<string>();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;

    async function loadCustomer() {
        const response = await getCustomer(Number(id));

        setCustomer(response.data);
        setEtag(response.etag ?? undefined); 
    }

    loadCustomer();
  }, [id]);

  return (
    <section>
      <PageHeader title={isEditMode ? "Edit Customer" : "Create Customer"} />

      <form onSubmit={handleSubmit}>
        <label>
          Surname
          <input type="text" name="surname" value={customer.surname} onChange={handleChange}/>
        </label>

        <label>
          Name
          <input type="text" name="name" value={customer.name} onChange={handleChange}/>
        </label>

        <label>
          Email
          <input type="email" name="email" value={customer.email} onChange={handleChange}/>
        </label>

        <label>
          Phone
          <input type="tel" name="phone" value={customer.phone} onChange={handleChange}/>
        </label>

        <FormActions submitLabel="Save Customer" cancelTo="/customers" />
      </form>
    </section>
  );

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();

    try {
      if (isEditMode) {
          await updateCustomer(
          Number(id),
          customer,
          etag === undefined ? "" : etag);
          navigate(`/customers/${id}`)
      } else {
        const response = await createCustomer(customer);
        const location = response.headers.get("Location");

        if (location) {
            const url = new URL(location, window.location.origin);
            const id = url.pathname.split("/").pop();

            navigate(`/customers/${id}`);
        }
      }
    }
    catch (err) {
      console.error("Submit failed:", err);
    }
  }
}