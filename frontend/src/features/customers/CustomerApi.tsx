import { httpClient } from "../../shared/api/httpClient";
import type { Customer } from "../../shared/types";


export function getCustomers(endpoint = "/customers") {
    return httpClient.get<Customer[]>(endpoint);
}

export function getCustomer(id: number) {
    return httpClient.get<Customer>(`/customers/${id}`);
}

export type CustomerInput = {
    surname: string;
    name: string;
    email: string;
    phone: string;
};

export function createCustomer(customer: CustomerInput) {
    return httpClient.post<void>("/customers", customer);
}

export function updateCustomer(
    id: number,
    customer: CustomerInput,
    etag: string,
) {
    return httpClient.put<void>(
        `/customers/${id}`,
        customer,
        etag,
    );
}

export function deleteCustomer(id: number) {
    return httpClient.delete<void>(`/customers/${id}`);
}