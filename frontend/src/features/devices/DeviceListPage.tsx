import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { parseLinks } from "../../shared/api/httpClient";
import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
import { SearchInput } from "../../shared/components/SearchInput";
import type { Device } from "../../shared/types/Device";
import { getDevices } from "./DeviceApi";

const PAGE_SIZE = 20;

const deviceColumns = [
  {
    header: "ID",
    render: (device: Device) => device.id,
  },
  {
    header: "Serial Number",
    render: (device: Device) => device.serialNumber,
  },
  {
    header: "Type",
    render: (device: Device) => device.type,
  },
  {
    header: "Brand",
    render: (device: Device) => device.brand,
  },
  {
    header: "Model",
    render: (device: Device) => device.model,
  },
  {
    header: "Customer ID",
    render: (device: Device) => device.customerId,
  },
  {
    header: "Action",
    render: (device: Device) => <Link to={`/devices/${device.id}`}>View</Link>,
  },
];

function buildDevicesEndpoint(page: number) {
  const offset = page * PAGE_SIZE;

  return `/devices?page=${page}&offset=${offset}&size=${PAGE_SIZE}`;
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

function getExactCustomerIdSearch(searchQuery: string) {
  const normalizedQuery = normalizeSearchQuery(searchQuery);
  const match = /^(?:customer|customerid|customer-id):?\s*(\d+)$/.exec(normalizedQuery);

  return match ? Number(match[1]) : null;
}

function getDeviceSearchText(device: Device) {
  return [
    device.serialNumber,
    device.type,
    device.brand,
    device.model,
    device.notes,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function matchesSearch(device: Device, searchQuery: string) {
  const normalizedQuery = normalizeSearchQuery(searchQuery);

  if (normalizedQuery === "") {
    return true;
  }

  const exactId = getExactIdSearch(normalizedQuery);

  if (exactId !== null) {
    return device.id === exactId;
  }

  const exactCustomerId = getExactCustomerIdSearch(normalizedQuery);

  if (exactCustomerId !== null) {
    return device.customerId === exactCustomerId;
  }

  return getDeviceSearchText(device).includes(normalizedQuery);
}

/**
 * Shows the device overview page with backend pagination and client-side search
 * over the currently displayed device page.
 */
export function DeviceListPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [pageInput, setPageInput] = useState("1");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextDevicesUrl, setNextDevicesUrl] = useState<string | null>(null);
  const [previousDevicesUrl, setPreviousDevicesUrl] = useState<string | null>(null);

  const filteredDevices = devices.filter((device) =>
    matchesSearch(device, searchQuery),
  );

  const loadDevices = useCallback(async (pageOrEndpoint: number | string = 0) => {
    const fallbackPage = typeof pageOrEndpoint === "number" ? pageOrEndpoint : 0;
    const endpoint = typeof pageOrEndpoint === "number"
      ? buildDevicesEndpoint(pageOrEndpoint)
      : pageOrEndpoint;
    const requestedPage = getPageFromEndpoint(endpoint, fallbackPage);

    try {
      setError(null);
      setIsLoading(true);

      const response = await getDevices(endpoint);
      const links = parseLinks(response.headers.get("Link"));

      setDevices(response.data);
      setCurrentPage(requestedPage);
      setPageInput(String(requestedPage + 1));
      setNextDevicesUrl(links.next ?? null);
      setPreviousDevicesUrl(
        links.prev ?? links.previous ?? (requestedPage > 0 ? buildDevicesEndpoint(requestedPage - 1) : null),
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

    void loadDevices(requestedPage - 1);
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadDevices(0);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadDevices]);

  return (
    <section>
      <PageHeader
        title="Devices"
        description="Overview of customer devices registered for repair."
        action={{
          label: "Add Device",
          to: "/devices/new",
        }}
      />

      <div className="toolbar">
        <SearchInput
          label="Search devices"
          placeholder="Search current page, id:4, customer:3..."
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <div className="pagination-controls" aria-label="Device pagination">
          <button
            className="button-link pagination-controls__button"
            type="button"
            onClick={() => loadDevices(0)}
            disabled={currentPage === 0 || isLoading}
          >
            First
          </button>

          <button
            className="button-link pagination-controls__button"
            type="button"
            onClick={() => previousDevicesUrl && loadDevices(previousDevicesUrl)}
            disabled={!previousDevicesUrl || isLoading}
          >
            Previous
          </button>

          <span className="pagination-controls__label">Page {currentPage + 1}</span>

          <form className="pagination-controls__jump" onSubmit={handlePageJump}>
            <label htmlFor="devices-page-jump">Go to page</label>
            <input
              id="devices-page-jump"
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
            onClick={() => nextDevicesUrl && loadDevices(nextDevicesUrl)}
            disabled={!nextDevicesUrl || isLoading}
          >
            Next
          </button>
        </div>
      </div>

      {isLoading && (
        <LoadingState
          title="Loading devices"
          description="Fetching registered devices from the backend."
        />
      )}

      {!isLoading && error && (
        <ErrorState title="Devices could not be loaded" description={error} />
      )}

      {!isLoading && !error && filteredDevices.length > 0 && (
        <DataTable
          columns={deviceColumns}
          rows={filteredDevices}
          getRowKey={(device) => device.id}
        />
      )}

      {!isLoading && !error && filteredDevices.length === 0 && (
        <EmptyState
          title="No devices found"
          description="Adjust your search, switch pages, or create a new device record. Use id:4 or customer:3 for exact ID searches."
        />
      )}
    </section>
  );
}
