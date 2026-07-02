import { type FormEvent, useCallback, useEffect, useState } from "react";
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

function buildCustomersEndpoint(page: number) {
  const offset = page * PAGE_SIZE;

  return `/customers?page=${page}&offset=${offset}&size=${PAGE_SIZE}`;
}

function getPageFromEndpoint(endpoint: string, fallbackPage: number) {
  try {
    const url = new URL(endpoint, window.location.origin);
    const pageParam = url.searchParams.get("page");

    if (pageParam !== null) {
      const page = Number(pageParam);

      if (Number.isFinite(page) && page >= 0) {
        return page;
      }
    }

    const offset = Number(url.searchParams.get("offset"));
    const size = Number(url.searchParams.get("size") ?? PAGE_SIZE);

    if (Number.isFinite(offset) && offset >= 0 && Number.isFinite(size) && size > 0) {
      return Math.floor(offset / size);
    }

    return fallbackPage;
  } catch {
    return fallbackPage;
  }
}

function normalizeSearchQuery(searchQuery: string) {
  return searchQuery.trim().toLowerCase();
}

function getExactIdSearch(searchQuery: string) {
  const normalizedQuery = normalizeSearchQuery(searchQuery);
  const match = /^(?:#|id:?)\s*(\d+)$/.exec(normalizedQuery);

  if (match) {
    return Number(match[1]);
  }

  if (/^\d+$/.test(normalizedQuery)) {
    return Number(normalizedQuery);
  }

  return null;
}

function getCustomerSearchText(customer: Customer) {
  return [customer.surname, customer.name, customer.email, customer.phone]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function matchesSearch(customer: Customer, searchQuery: string) {
  const normalizedQuery = normalizeSearchQuery(searchQuery);

  if (normalizedQuery === "") {
    return true;
  }

  const exactId = getExactIdSearch(normalizedQuery);

  if (exactId !== null) {
    return customer.id === exactId;
  }

  return getCustomerSearchText(customer).includes(normalizedQuery);
}

/**
 * Shows the customer overview page with backend pagination and client-side search
 * over the currently displayed customer page.
 */
export function CustomerListPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [pageInput, setPageInput] = useState("1");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextCustomersUrl, setNextCustomersUrl] = useState<string | null>(null);
  const [previousCustomersUrl, setPreviousCustomersUrl] = useState<string | null>(null);

  const filteredCustomers = customers.filter((customer) =>
    matchesSearch(customer, searchQuery),
  );

  const loadCustomers = useCallback(async (pageOrEndpoint: number | string = 0) => {
    const fallbackPage = typeof pageOrEndpoint === "number" ? pageOrEndpoint : 0;
    const endpoint = typeof pageOrEndpoint === "number"
      ? buildCustomersEndpoint(pageOrEndpoint)
      : pageOrEndpoint;
    const requestedPage = getPageFromEndpoint(endpoint, fallbackPage);

    try {
      setError(null);
      setIsLoading(true);

      const response = await getCustomers(endpoint);
      const links = parseLinks(response.headers.get("Link"));

      setCustomers(response.data);
      setCurrentPage(requestedPage);
      setPageInput(String(requestedPage + 1));
      setNextCustomersUrl(links.next ?? null);
      setPreviousCustomersUrl(
        links.prev ?? links.previous ?? (requestedPage > 0 ? buildCustomersEndpoint(requestedPage - 1) : null),
      );
    } catch {
      setError("The backend request failed. Check whether the API is running and reachable.");
    } finally {
      setIsLoading(false);
    }
  }, []);


  function handlePageJump(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const requestedPage = Number(pageInput);

    if (!Number.isInteger(requestedPage) || requestedPage < 1) {
      setPageInput(String(currentPage + 1));
      return;
    }

    void loadCustomers(requestedPage - 1);
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadCustomers(0);
    }, 0);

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
          placeholder="Search current page or id:3..."
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <div className="pagination-controls" aria-label="Customer pagination">
          <button
            className="button-link pagination-controls__button"
            type="button"
            onClick={() => loadCustomers(0)}
            disabled={currentPage === 0 || isLoading}
          >
            First
          </button>

          <button
            className="button-link pagination-controls__button"
            type="button"
            onClick={() => previousCustomersUrl && loadCustomers(previousCustomersUrl)}
            disabled={!previousCustomersUrl || isLoading}
          >
            Previous
          </button>

          <span className="pagination-controls__label">Page {currentPage + 1}</span>

          <form className="pagination-controls__jump" onSubmit={handlePageJump}>
            <label htmlFor="customers-page-jump">Go to page</label>
            <input
              id="customers-page-jump"
              min="1"
              type="number"
              value={pageInput}
              onChange={(event) => setPageInput(event.target.value)}
              disabled={isLoading}
            />
            <button
              className="button-link pagination-controls__button pagination-controls__button--compact"
              type="submit"
              disabled={isLoading}
            >
              Go
            </button>
          </form>

          <button
            className="button-link pagination-controls__button"
            type="button"
            onClick={() => nextCustomersUrl && loadCustomers(nextCustomersUrl)}
            disabled={!nextCustomersUrl || isLoading}
          >
            Next
          </button>
        </div>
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

      {!isLoading && !error && filteredCustomers.length > 0 && (
        <DataTable
          columns={customerColumns}
          rows={filteredCustomers}
          getRowKey={(customer) => customer.id}
        />
      )}

      {!isLoading && !error && filteredCustomers.length === 0 && (
        <EmptyState
          title="No customers found"
          description="Adjust your search, switch pages, or create a new customer record. Use id:3 for an exact customer ID search."
        />
      )}
    </section>
  );
}
