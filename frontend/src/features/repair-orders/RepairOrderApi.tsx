import { httpClient } from "../../shared/api/httpClient";
import type { RepairOrder } from "../../shared/types";

export function getOrders(endpoint = "/orders") {
    return httpClient.get<RepairOrder[]>(endpoint);
}

export function getOrder(id: number) {
    return httpClient.get<RepairOrder>(`/orders/${id}`);
}

export type OrderInput = Omit<RepairOrder, "id">;

export function createOrder(order: OrderInput) {
    return httpClient.post<void>("/orders", order);
}

export function updateOrder(
    id: number,
    order: OrderInput,
    etag: string,
) {
    return httpClient.put<void>(
        `/orders/${id}`,
        order,
        etag,
    );
}

export function deleteOrder(id: number) {
    return httpClient.delete<void>(`/orders/${id}`);
}