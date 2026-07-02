import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { PageHeader } from "../../shared/components/PageHeader";
import { SearchInput } from "../../shared/components/SearchInput";
import { parseLinks } from "../../shared/api/httpClient";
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

/**
 * Shows the device overview page with backend-loaded devices and local search.
 */
export function DeviceListPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextDevicesUrl, setNextDevicesUrl] = useState<string | null>(null);

  const loadDevices = useCallback(async (endpoint = "/devices", append = false) => {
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
      const trimmedQuery = searchQuery.trim();
      const endpoint = trimmedQuery
        ? `/devices?size=20&query=${encodeURIComponent(trimmedQuery)}`
        : "/devices?size=20";

      // Loading backend data on page entry and search changes intentionally updates local page state.
      void loadDevices(endpoint);
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [loadDevices, searchQuery]);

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
          placeholder="Search devices..."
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
          description="Adjust your search or create a new device record."
        />
      )}
    </section>
  );


  function loadMoreDevices() {
    if (!nextDevicesUrl) return;

    loadDevices(nextDevicesUrl, true);
  }
}
