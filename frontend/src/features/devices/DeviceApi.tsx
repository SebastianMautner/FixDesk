import { httpClient } from "../../shared/api/httpClient";
import type { Device } from "../../shared/types";

export function getDevices(endpoint = "/devices") {
    return httpClient.get<Device[]>(endpoint);
}

export function getDevice(id: number) {
    return httpClient.get<Device>(`/devices/${id}`);
}

export type DeviceInput = Omit<Device, "id">;

export function createDevice(Device: DeviceInput) {
    return httpClient.post<void>("/devices", Device);
}

export function updateDevice(
    id: number,
    Device: DeviceInput,
    etag: string,
) {
    return httpClient.put<void>(
        `/devices/${id}`,
        Device,
        etag,
    );
}

export function deleteDevice(id: number) {
    return httpClient.delete<void>(`/devices/${id}`);
}
