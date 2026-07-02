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
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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
      setActionError(null);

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
            <button
              className="button-link button-link--danger"
              type="button"
              onClick={() => {
                setActionError(null);
                setIsDeleteDialogOpen(true);
              }}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Device"}
            </button>
            <Link className="button-link" to={`/devices/${device.id}/edit`}>
              Edit Device
            </Link>
            <Link to="/devices">Back to Devices</Link>
          </div>
        </div>
      </div>

      {isDeleteDialogOpen ? (
        <div
          className="confirm-dialog__backdrop"
          role="presentation"
          onClick={() => {
            if (!isDeleting) setIsDeleteDialogOpen(false);
          }}
        >
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-device-title"
            aria-describedby="delete-device-description"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="confirm-dialog__eyebrow">Confirm delete</p>

            <h2 id="delete-device-title">
              Delete {device.brand} {device.model}?
            </h2>

            <p id="delete-device-description">
              This removes device {device.serialNumber} from the backend. The action cannot be undone.
            </p>

            {actionError ? (
              <p className="confirm-dialog__error" role="alert">
                {actionError}
              </p>
            ) : null}

            <div className="confirm-dialog__actions">
              <button
                className="button-link"
                type="button"
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="button-link button-link--danger"
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );

  async function handleDelete() {
    if (!device || isDeleting) return;

    try {
      setIsDeleting(true);
      setActionError(null);
      await deleteDevice(device.id);
      navigate("/devices");
    } catch {
      setActionError("The device could not be deleted. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }
}
