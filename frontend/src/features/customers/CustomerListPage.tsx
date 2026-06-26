import { useState } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { PageHeader } from "../../shared/components/PageHeader";
import { SearchInput } from "../../shared/components/SearchInput";

type Customer = {
  id: number;
  surname: string;
  name: string;
  email: string;
  phone: string;
};

const customers: Customer[] = [
  {
    id: 1,
    surname: "Smith",
    name: "Anna",
    email: "anna@example.com",
    phone: "+49 ...",
  },
  {
    id: 2,
    surname: "Meyer",
    name: "Max",
    email: "max@example.com",
    phone: "+49 ...",
  },
];

const customerColumns = [
  {
    header: "ID",
    render: (customer: Customer) => customer.id,
  },
  {
    header: "Surname",
    render: (customer: Customer) => customer.surname,
  },
  {
    header: "Name",
    render: (customer: Customer) => customer.name,
  },
  {
    header: "Email",
    render: (customer: Customer) => customer.email,
  },
  {
    header: "Phone",
    render: (customer: Customer) => customer.phone,
  },
  {
    header: "Action",
    render: (customer: Customer) => (
      <Link to={`/customers/${customer.id}`}>View</Link>
    ),
  },
];

/**
 * Shows the customer overview page with search input and customer table.
 */
export function CustomerListPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();

  const filteredCustomers = customers.filter((customer) => {
    const searchableCustomerText = [
      customer.id,
      customer.surname,
      customer.name,
      customer.email,
      customer.phone,
    ]
      .join(" ")
      .toLowerCase();

    return searchableCustomerText.includes(normalizedSearchQuery);
  });

  return (
    <section>
      <PageHeader
        title="Customers"
        description="Overview of repair shop customers."
        action={{
          label: "Add Customer",
          to: "/customers/new",
        }}
      />

      <div className="toolbar">
        <SearchInput
          label="Search customers"
          placeholder="Search customers..."
          value={searchQuery}
          onChange={setSearchQuery}
        />
      </div>

      {filteredCustomers.length > 0 ? (
        <DataTable
          columns={customerColumns}
          rows={filteredCustomers}
          getRowKey={(customer) => customer.id}
        />
      ) : (
        <EmptyState
          title="No customers found"
          description="Adjust your search or create a new customer record."
        />
      )}
    </section>
  );
}