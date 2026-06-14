import { Link, useParams } from "react-router-dom";

const devices = [
  {
    id: "1",
    serialNumber: "ABC123",
    type: "Phone",
    brand: "Apple",
    model: "iPhone 13",
    notes: "Broken screen",
    customerId: "1",
  },
  {
    id: "2",
    serialNumber: "XYZ789",
    type: "Laptop",
    brand: "Dell",
    model: "XPS 13",
    notes: "Battery does not charge reliably",
    customerId: "2",
  },
];

export function DeviceDetailPage() {
  const { id } = useParams();
  const device = devices.find((entry) => entry.id === id);

  if (!device) {
    return (
      <section>
        <h1>Device not found</h1>
        <p>No device with ID {id} exists in the scaffold data.</p>
        <Link to="/devices">Back to Devices</Link>
      </section>
    );
  }

  return (
    <section>
      <div className="record-card">
        <div className="record-card__header">Device: {device.id}</div>

        <div className="record-card__body">
          <h1 className="record-card__title">
            {device.brand} {device.model}
          </h1>

          <dl>
            <dt>Serial Number</dt>
            <dd>{device.serialNumber}</dd>

            <dt>Type</dt>
            <dd>{device.type}</dd>

            <dt>Notes</dt>
            <dd>{device.notes}</dd>

            <dt>Customer ID</dt>
            <dd>{device.customerId}</dd>
          </dl>
        </div>

        <div className="record-card__footer">
          <span className="record-card__tag">Device</span>

          <div className="actions">
            <Link className="button-link" to={`/devices/${device.id}/edit`}>
              Edit Device
            </Link>
            <Link to="/devices">Back to Devices</Link>
          </div>
        </div>
      </div>
    </section>
  );
}