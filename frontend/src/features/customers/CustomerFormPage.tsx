import { useParams } from "react-router-dom";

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
  const [etag, setEtag] = useState<string>();

  useEffect(() => {
    if (!id) return;

    async function loadCustomer() {
        const response = await getCustomer(Number(id));

        setCustomer(response.data);
        setEtag(response.etag ?? undefined); 
    }

    loadCustomer();
}, [id]);

  const [customer, setCustomer] = useState({
    surname: "",
    name: "",
    email: "",
    phone: "",
  });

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
      } else {
        await createCustomer(customer);
      }
    }
    catch (err) {
      console.error("Submit failed:", err);
      alert(JSON.stringify(err));
    }
  }
}