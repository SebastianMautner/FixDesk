import { Link } from "react-router-dom";

import { DataTable } from "../../shared/components/DataTable";
import { PageHeader } from "../../shared/components/PageHeader";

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

/**
 * Shows the device overview page with search input and device table.
 */
export function DeviceListPage() {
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
        <input type="search" placeholder="Search devices..." />
      </div>

      <DataTable
        columns={deviceColumns}
        rows={devices}
        getRowKey={(device) => device.id}
      />
    </section>
  );
}