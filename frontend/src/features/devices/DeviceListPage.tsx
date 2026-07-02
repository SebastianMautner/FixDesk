import { useCallback, useEffect, useState } from "react";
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
 * Shows the device overview page with backend-loaded devices and client-side search.
 */
export function DeviceListPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextDevicesUrl, setNextDevicesUrl] = useState<string | null>(null);

  const filteredDevices = devices.filter((device) =>
    matchesSearch(device, searchQuery),
  );

  const loadDevices = useCallback(async (endpoint = "/devices?size=20", append = false) => {
    try {
      setError(null);

      if (!append) {
        setIsLoading(true);
      }

      const response = await getDevices(endpoint);
      const links = parseLinks(response.headers.get("Link"));

      setDevices((currentDevices) =>
        append ? [...currentDevices, ...response.data] : response.data,
      );
      setNextDevicesUrl(links.next ?? null);
    } catch {
      setError("The backend request failed. Check whether the API is running and reachable.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadDevices();
    }, 0);

    return () => window.clearTimeout(timeout);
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
          placeholder="Search devices, id:4, customer:3..."
          value={searchQuery}
          onChange={setSearchQuery}
        />

        {nextDevicesUrl && (
          <button type="button" onClick={loadMoreDevices}>
            Load more devices
          </button>
        )}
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
          description="Adjust your search or create a new device record. Use id:4 or customer:3 for exact ID searches."
        />
      )}
    </section>
  );

  function loadMoreDevices() {
    if (!nextDevicesUrl) return;

    loadDevices(nextDevicesUrl, true);
  }
}
