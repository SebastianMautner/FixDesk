import { Link, useNavigate, useParams } from "react-router-dom";
import { deviceDummy1, deviceDummy2 } from "./DeviceData";
import { deleteDevice } from "./DeviceApi";

const devices = [
  deviceDummy1,
  deviceDummy2,
];

export function DeviceDetailPage() {
  const { id } = useParams();
  const device = devices.find((entry) => entry.id === Number(id));
  const navigate = useNavigate();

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
            <button
                type="button"
                onClick={handleDelete}
            >
                Delete Device
            </button>
            <Link className="button-link" to={`/devices/${device.id}/edit`}>
              Edit Device
            </Link>
            <Link to="/devices">Back to Devices</Link>
          </div>
        </div>
      </div>
    </section>
  );

  async function handleDelete() {
      if (!device) return;
  
      const confirmed = window.confirm(
          `Delete customer ${device.serialNumber}?`
      );
  
      if (!confirmed) {
          return;
      }
  
      try {
          await deleteDevice(device.id);
          navigate("/customers");
      } catch (err) {
          console.error(err);
      }
    }
}