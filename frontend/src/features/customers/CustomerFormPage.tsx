import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { createCustomer, getCustomer, updateCustomer, type CustomerInput } from "./CustomerApi";

const emptyCustomer: CustomerInput = {
  surname: "",
  name: "",
  email: "",
  phone: "",
};

/**
 * Shows the customer create and edit form.
 * The view uses the same dark record layout as the customer detail page while
 * keeping the form limited to backend-supported customer fields.
 */
export function CustomerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [customer, setCustomer] = useState<CustomerInput>(emptyCustomer);
  const [etag, setEtag] = useState<string>();
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) {
      return;
    }

    async function loadCustomer() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await getCustomer(Number(id));

        setCustomer({
          surname: response.data.surname,
          name: response.data.name,
          email: response.data.email,
          phone: response.data.phone,
        });
        setEtag(response.etag ?? undefined);
      } catch {
        setError("The customer record could not be loaded for editing.");
      } finally {
        setIsLoading(false);
      }
    }

    loadCustomer();
  }, [id]);

  if (isLoading) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <LoadingState
          title="Loading customer record"
          description="Fetching customer data from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section className="customer-record-page customer-record-page--state">
        <ErrorState title="Customer form unavailable" description={error} />
        <Link className="button-link" to="/customers">
          Back to registry
        </Link>
      </section>
    );
  }

  return (
    <section className="customer-record-page customer-form-record-page">
      <header className="customer-record-header">
        <div>
          <h1>{isEditMode ? "Edit Customer Record" : "Customer Registration"}</h1>
          <div className="record-id-pill">
            <span aria-hidden="true">▣</span>
            {isEditMode ? `#CUST-${id}` : "NEW SUBJECT"}
          </div>
        </div>

        <div className="record-detail-actions">
          <Link className="record-action" to={isEditMode ? `/customers/${id}` : "/customers"}>
            Abort Entry
          </Link>
        </div>
      </header>

      <form className="customer-record-form" onSubmit={handleSubmit}>
        <div className="customer-record-grid customer-record-form-grid">
          <aside className="customer-record-sidebar" aria-label="Registration context">
            <section className="record-module">
              <div className="record-module__corner" aria-hidden="true">
                ID
              </div>

              <h2>Registry Context</h2>

              <div className="record-field-stack">
                <div className="record-field">
                  <span className="record-field__label">Mode</span>
                  <strong>{isEditMode ? "Update existing subject" : "Create new subject"}</strong>
                </div>

                <div className="record-field">
                  <span className="record-field__label">Record Scope</span>
                  <code>{isEditMode ? `CUSTOMER_${id}` : "CUSTOMER_NEW"}</code>
                </div>

                <div className="record-field">
                  <span className="record-field__label">Required Payload</span>
                  <span>Name, surname, email, phone</span>
                </div>

                <div className="record-field">
                  <span className="record-field__label">Backend Contract</span>
                  <span className="record-state-badge record-state-badge--registered">
                    Supported fields only
                  </span>
                </div>
              </div>
            </section>

            <section className="record-module">
              <h2>Input Notes</h2>

              <div className="record-field-stack">
                <div className="record-field">
                  <span className="record-field__label">Identity</span>
                  <span>Use the customer name exactly as it should appear in records.</span>
                </div>

                <div className="record-field">
                  <span className="record-field__label">Communication</span>
                  <span>Email and phone are stored as the primary contact channel.</span>
                </div>
              </div>
            </section>
          </aside>

          <div className="customer-record-main">
            <section className="record-module record-module--form">
              <h2>Subject Identity</h2>

              <div className="customer-record-form-fields customer-record-form-fields--two">
                <label className="record-form-field">
                  <span>First name</span>
                  <input
                    type="text"
                    name="name"
                    value={customer.name}
                    onChange={handleChange}
                    placeholder="Alyx"
                    required
                  />
                </label>

                <label className="record-form-field">
                  <span>Surname</span>
                  <input
                    type="text"
                    name="surname"
                    value={customer.surname}
                    onChange={handleChange}
                    placeholder="Vance"
                    required
                  />
                </label>
              </div>
            </section>

            <section className="record-module record-module--form">
              <h2>Communication Channel</h2>

              <div className="customer-record-form-fields customer-record-form-fields--two">
                <label className="record-form-field">
                  <span>Email</span>
                  <input
                    type="email"
                    name="email"
                    value={customer.email}
                    onChange={handleChange}
                    placeholder="customer@example.com"
                    required
                  />
                </label>

                <label className="record-form-field">
                  <span>Phone</span>
                  <input
                    type="tel"
                    name="phone"
                    value={customer.phone}
                    onChange={handleChange}
                    placeholder="+49 000 000000"
                    required
                  />
                </label>
              </div>
            </section>

            {submitError ? (
              <p className="record-form-error" role="alert">
                {submitError}
              </p>
            ) : null}

            <div className="record-form-actions">
              <span className="record-form-ready">
                <span aria-hidden="true" />
                Ready for registry write
              </span>

              <div className="record-detail-actions record-form-action-buttons">
                <Link className="record-action" to={isEditMode ? `/customers/${id}` : "/customers"}>
                  Cancel
                </Link>

                <button
                  className="record-action record-action--primary"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : isEditMode
                      ? "Save Record"
                      : "Register Subject"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  );

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setCustomer({
      ...customer,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (isEditMode) {
        await updateCustomer(Number(id), customer, etag ?? "");
        navigate(`/customers/${id}`);
        return;
      }

      const response = await createCustomer(customer);
      const location = response.headers.get("Location");

      if (location) {
        const url = new URL(location, window.location.origin);
        const createdCustomerId = url.pathname.split("/").pop();

        navigate(`/customers/${createdCustomerId}`);
        return;
      }

      navigate("/customers");
    } catch {
      setSubmitError("The customer record could not be saved. Check the backend and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }
}
