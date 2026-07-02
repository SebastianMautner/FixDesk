import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
import { PaginationControls } from "../../shared/components/PaginationControls";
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

function buildDevicesEndpoint(page: number, searchQuery: string) {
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

  return `/devices?${params.toString()}`;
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
 * Shows the device overview page with backend-backed search and pagination.
 */
export function DeviceListPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDevices = useCallback(async (page = 0) => {
    try {
      setError(null);
      setIsLoading(true);

      const response = await getDevices(buildDevicesEndpoint(page, searchQuery));

      setDevices(response.data);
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
      void loadDevices(0);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [loadDevices]);

  return (
    <section>
      <PageHeader
        title="Devices"
        description="Registered customer devices and repair candidates."
        action={{
          label: "Add Device",
          to: "/devices/new",
        }}
      />

      <div className="toolbar">
        <SearchInput
          label="Search devices"
          placeholder="Search all devices, id:4, customer:3..."
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <PaginationControls
          ariaLabel="Device pagination"
          currentPage={currentPage}
          totalPages={totalPages}
          isLoading={isLoading}
          inputId="devices-page-jump"
          onPageChange={(page) => loadDevices(page)}
        />
      </div>

      {isLoading && (
        <LoadingState
          title="Loading devices"
          description="Fetching devices from the backend."
        />
      )}

      {!isLoading && error && (
        <ErrorState title="Devices could not be loaded" description={error} />
      )}

      {!isLoading && !error && devices.length > 0 && (
        <DataTable
          columns={deviceColumns}
          rows={devices}
          getRowKey={(device) => device.id}
        />
      )}

      {!isLoading && !error && devices.length === 0 && (
        <EmptyState
          title="No devices found"
          description="Adjust your search or create a new device record. Use id:4 or customer:3 for exact ID searches."
        />
      )}
    </section>
  );
}
