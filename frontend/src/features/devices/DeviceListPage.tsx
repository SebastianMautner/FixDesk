import { useState } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "../../shared/components/DataTable";
import { EmptyState } from "../../shared/components/EmptyState";
import { PageHeader } from "../../shared/components/PageHeader";
import { SearchInput } from "../../shared/components/SearchInput";

type Device = {
  id: number;
  serialNumber: string;
  type: string;
  brand: string;
  model: string;
  customerId: number;
};

const devices: Device[] = [
  {
    id: 1,
    serialNumber: "ABC123",
    type: "Phone",
    brand: "Apple",
    model: "iPhone 13",
    customerId: 1,
  },
  {
    id: 2,
    serialNumber: "XYZ789",
    type: "Laptop",
    brand: "Dell",
    model: "XPS 13",
    customerId: 2,
  },
];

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

function matchesDeviceSearch(device: Device, searchQuery: string) {
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();

  if (normalizedSearchQuery === "") {
    return true;
  }

  const isNumericSearch = /^\d+$/.test(normalizedSearchQuery);

  if (isNumericSearch) {
    return (
      String(device.id) === normalizedSearchQuery ||
      String(device.customerId) === normalizedSearchQuery
    );
  }

  const searchableDeviceFields = [
    device.serialNumber,
    device.type,
    device.brand,
    device.model,
  ];

  return searchableDeviceFields.some((field) =>
    field.toLowerCase().includes(normalizedSearchQuery),
  );
}

/**
 * Shows the device overview page with search input and device table.
 */
export function DeviceListPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDevices = devices.filter((device) =>
    matchesDeviceSearch(device, searchQuery),
  );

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
      </div>

      {filteredDevices.length > 0 ? (
        <DataTable
          columns={deviceColumns}
          rows={filteredDevices}
          getRowKey={(device) => device.id}
        />
      ) : (
        <EmptyState
          title="No devices found"
          description="Adjust your search or create a new device record."
        />
      )}
    </section>
  );
}