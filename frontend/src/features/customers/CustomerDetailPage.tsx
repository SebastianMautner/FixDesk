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
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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
      setActionError(null);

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
            <button
              className="button-link button-link--danger"
              type="button"
              onClick={() => {
                setActionError(null);
                setIsDeleteDialogOpen(true);
              }}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Customer"}
            </button>
            <Link className="button-link" to={`/customers/${customer.id}/edit`}>
              Edit Customer
            </Link>
            <Link to="/customers">Back to Customers</Link>
          </div>
        </div>
      </div>

      {isDeleteDialogOpen ? (
        <div
          className="confirm-dialog__backdrop"
          role="presentation"
          onClick={() => {
            if (!isDeleting) setIsDeleteDialogOpen(false);
          }}
        >
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-customer-title"
            aria-describedby="delete-customer-description"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="confirm-dialog__eyebrow">Confirm delete</p>

            <h2 id="delete-customer-title">
              Delete {customer.name} {customer.surname}?
            </h2>

            <p id="delete-customer-description">
              This removes the customer from the backend. The action cannot be undone.
            </p>

            {actionError ? (
              <p className="confirm-dialog__error" role="alert">
                {actionError}
              </p>
            ) : null}

            <div className="confirm-dialog__actions">
              <button
                className="button-link"
                type="button"
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="button-link button-link--danger"
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );

  async function handleDelete() {
    if (!customer || isDeleting) return;

    try {
      setIsDeleting(true);
      setActionError(null);
      await deleteCustomer(customer.id);
      navigate("/customers");
    } catch {
      setActionError("The customer could not be deleted. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }
}
