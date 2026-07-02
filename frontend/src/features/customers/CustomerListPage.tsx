import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
import { PaginationControls } from "../../shared/components/PaginationControls";
import { SearchInput } from "../../shared/components/SearchInput";
import type { Customer } from "../../shared/types/Customer";
import { getCustomers } from "./CustomerApi";

const PAGE_SIZE = 20;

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

function buildCustomersEndpoint(page: number, searchQuery: string) {
  const offset = page * PAGE_SIZE;
  const params = new URLSearchParams({
    page: String(page),
    offset: String(offset),
    size: String(PAGE_SIZE),
  });
  const trimmedQuery = searchQuery.trim();

  if (trimmedQuery !== "") {
    params.set("query", trimmedQuery);
  }

  return `/customers?${params.toString()}`;
}

function getHeaderNumber(headers: Headers, name: string) {
  const value = Number(headers.get(name));

  return Number.isFinite(value) ? value : null;
}

function getTotalPages(headers: Headers) {
  const totalPages = getHeaderNumber(headers, "X-Total-Pages");

  if (totalPages !== null) {
    return Math.max(1, totalPages);
  }

  const totalCount = getHeaderNumber(headers, "X-Total-Count");

  if (totalCount !== null) {
    return Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  }

  return 1;
}

function getCurrentPage(headers: Headers, fallbackPage: number) {
  const currentPage = getHeaderNumber(headers, "X-Current-Page");

  if (currentPage !== null && currentPage >= 0) {
    return currentPage;
  }

  return fallbackPage;
}

/**
 * Shows the customer overview page with backend-backed search and pagination.
 */
export function CustomerListPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = useCallback(async (page = 0) => {
    try {
      setError(null);
      setIsLoading(true);

      const response = await getCustomers(buildCustomersEndpoint(page, searchQuery));

      setCustomers(response.data);
      setCurrentPage(getCurrentPage(response.headers, page));
      setTotalPages(getTotalPages(response.headers));
    } catch {
      setError("The backend request failed. Check whether the API is running and reachable.");
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadCustomers(0);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [loadCustomers]);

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
          placeholder="Search all customers or id:3..."
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <PaginationControls
          ariaLabel="Customer pagination"
          currentPage={currentPage}
          totalPages={totalPages}
          isLoading={isLoading}
          inputId="customers-page-jump"
          onPageChange={(page) => loadCustomers(page)}
        />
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
          description="Adjust your search or create a new customer record. Use id:3 for an exact customer ID search."
        />
      )}
    </section>
  );
}
