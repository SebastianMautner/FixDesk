import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import type { Customer } from "../../shared/types/Customer";
import { deleteCustomer, getCustomer } from "./CustomerApi";

/**
 * Shows one backend-loaded customer and allows editing or deleting it.
 */
export function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomer = useCallback(async () => {
    const customerId = Number(id);

    if (!id || Number.isNaN(customerId)) {
      setError("The customer ID in the URL is invalid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await getCustomer(customerId);
      setCustomer(response.data);
    } catch {
      setCustomer(null);
      setError("The backend request failed. Check whether the customer exists and the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCustomer();
  }, [loadCustomer]);

  if (isLoading) {
    return (
      <section>
        <LoadingState
          title="Loading customer"
          description="Fetching the selected customer from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section>
        <ErrorState title="Customer could not be loaded" description={error} />
        <Link to="/customers">Back to Customers</Link>
      </section>
    );
  }

  if (!customer) {
    return (
      <section>
        <EmptyState
          title="Customer not found"
          description={`No customer with ID ${id} exists in the backend.`}
        />
        <Link to="/customers">Back to Customers</Link>
      </section>
    );
  }

  return (
    <section>
      <div className="record-card">
        <div className="record-card__header">Customer: {customer.id}</div>

        <div className="record-card__body">
          <h1 className="record-card__title">
            {customer.name} {customer.surname}
          </h1>

          <dl>
            <dt>Email</dt>
            <dd>{customer.email}</dd>

            <dt>Phone</dt>
            <dd>{customer.phone}</dd>
          </dl>
        </div>

        <div className="record-card__footer">
          <span className="record-card__tag">Customer</span>

          <div className="actions">
            <button className="button-link" type="button" onClick={handleDelete}>
              Delete Customer
            </button>
            <Link className="button-link" to={`/customers/${customer.id}/edit`}>
              Edit Customer
            </Link>
            <Link to="/customers">Back to Customers</Link>
          </div>
        </div>
      </div>
    </section>
  );

  async function handleDelete() {
    if (!customer) return;

    const confirmed = window.confirm(
      `Delete customer ${customer.name} ${customer.surname}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteCustomer(customer.id);
      navigate("/customers");
    } catch {
      setError("The customer could not be deleted. Please try again.");
    }
  }
}
