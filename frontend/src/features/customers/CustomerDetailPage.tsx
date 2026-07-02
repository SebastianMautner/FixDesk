import { Link, useParams } from "react-router-dom";
import { customerDummy1, customerDummy2 } from "./CustomerData";
import { deleteCustomer } from "./CustomerApi";
import { useNavigate } from "react-router-dom";

const customers = [
  customerDummy1,
  customerDummy2
];

export function CustomerDetailPage() {
  const { id } = useParams();
  const customer = customers.find((entry) => entry.id === Number(id));
  const navigate = useNavigate();

  if (!customer) {
    return (
      <section>
        <h1>Customer not found</h1>
        <p>No customer with ID {id} exists in the scaffold data.</p>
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
                type="button"
                onClick={handleDelete}
            >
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
        `Delete customer ${customer.name} ${customer.surname}?`
    );

    if (!confirmed) {
        return;
    }

    try {
        await deleteCustomer(customer.id);
        navigate("/customers");
    } catch (err) {
        console.error(err);
    }
  }
}

