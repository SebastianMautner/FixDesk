import { Link, useParams } from "react-router-dom";

const customers = [
  {
    id: "1",
    surname: "Smith",
    name: "Anna",
    email: "anna@example.com",
    phone: "+49 ...",
  },
  {
    id: "2",
    surname: "Meyer",
    name: "Max",
    email: "max@example.com",
    phone: "+49 ...",
  },
];

export function CustomerDetailPage() {
  const { id } = useParams();
  const customer = customers.find((entry) => entry.id === id);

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
            <Link className="button-link" to={`/customers/${customer.id}/edit`}>
              Edit Customer
            </Link>
            <Link to="/customers">Back to Customers</Link>
          </div>
        </div>
      </div>
    </section>
  );
}