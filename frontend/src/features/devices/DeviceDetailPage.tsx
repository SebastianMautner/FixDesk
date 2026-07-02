import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import type { Device } from "../../shared/types";
import { deleteDevice, getDevice } from "./DeviceApi";

/**
 * Shows one backend-loaded device and allows editing or deleting it.
 */
export function DeviceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [device, setDevice] = useState<Device | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDevice = useCallback(async () => {
    const deviceId = Number(id);

    if (!id || Number.isNaN(deviceId)) {
      setError("The device ID in the URL is invalid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await getDevice(deviceId);
      setDevice(response.data);
    } catch {
      setDevice(null);
      setError("The backend request failed. Check whether the device exists and the API is running.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Loading backend data on page entry intentionally updates local page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDevice();
  }, [loadDevice]);

  if (isLoading) {
    return (
      <section>
        <LoadingState
          title="Loading device"
          description="Fetching the selected device from the backend."
        />
      </section>
    );
  }

  if (error) {
    return (
      <section>
        <ErrorState title="Device could not be loaded" description={error} />
        <Link to="/devices">Back to Devices</Link>
      </section>
    );
  }

  if (!device) {
    return (
      <section>
        <EmptyState
          title="Device not found"
          description={`No device with ID ${id} exists in the backend.`}
        />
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
            <button type="button" onClick={handleDelete}>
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
      `Delete device ${device.serialNumber}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteDevice(device.id);
      navigate("/devices");
    } catch {
      setError("The device could not be deleted. Please try again.");
    }
  }
}
