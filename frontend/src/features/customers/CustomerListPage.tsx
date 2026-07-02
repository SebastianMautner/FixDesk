import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { parseLinks } from "../../shared/api/httpClient";
import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
import { SearchInput } from "../../shared/components/SearchInput";
import type { Customer } from "../../shared/types/Customer";
import { getCustomers } from "./CustomerApi";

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
 * Shows the customer overview page with backend-loaded customer data and search support.
 */
export function CustomerListPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextCustomersUrl, setNextCustomersUrl] = useState<string | null>(null);

  const loadCustomers = useCallback(async (endpoint = "/customers?size=20", append = false) => {
    try {
      setError(null);

      if (!append) {
        setIsLoading(true);
      }

      const response = await getCustomers(endpoint);
      const links = parseLinks(response.headers.get("Link"));

      setCustomers((currentCustomers) =>
        append ? [...currentCustomers, ...response.data] : response.data,
      );
      setNextCustomersUrl(links.next ?? null);
    } catch {
      setError("The backend request failed. Check whether the API is running and reachable.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const trimmedQuery = searchQuery.trim();
      const endpoint = trimmedQuery
        ? `/customers?size=20&query=${encodeURIComponent(trimmedQuery)}`
        : "/customers?size=20";

      void loadCustomers(endpoint);
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [loadCustomers, searchQuery]);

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

        {nextCustomersUrl && (
          <button type="button" onClick={loadMoreCustomers}>
            Load more customers
          </button>
        )}
      </div>

      {isLoading && (
        <LoadingState
          title="Loading customers"
          description="Fetching customer records from the backend."
        />
      )}

      {!isLoading && error && (
        <ErrorState title="Customers could not be loaded" description={error} />
      )}

      {!isLoading && !error && customers.length > 0 && (
        <DataTable
          columns={customerColumns}
          rows={customers}
          getRowKey={(customer) => customer.id}
        />
      )}

      {!isLoading && !error && customers.length === 0 && (
        <EmptyState
          title="No customers found"
          description="Adjust your search or create a new customer record."
        />
      )}
    </section>
  );

  function loadMoreCustomers() {
    if (!nextCustomersUrl) return;

    loadCustomers(nextCustomersUrl, true);
  }
}
