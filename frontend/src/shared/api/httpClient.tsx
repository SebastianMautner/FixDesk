import { API_BASE_URL } from "./config";
import type { ApiError, ApiResponse } from "./types";

async function request<T>(
    endpoint: string,
    options: RequestInit = {},
): Promise<ApiResponse<T>> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        ...options,
    });

    const etag = response.headers.get("ETag");

    if (!response.ok) {
        let message = response.statusText;

        try {
            const errorBody = await response.json();
            message = errorBody.message ?? message;
        } catch {
            // ignore parsing errors
        }

        throw {
            status: response.status,
            message,
        } satisfies ApiError;
    }

    const data = await response.json();

    return {
        data,
        etag,
    };
}

function get<T>(url: string) {
    return request<T>(url, {
        method: "GET",
    });
}

function post<T>(url: string, body?: unknown) {
    return request<T>(url, {
        method: "POST",
        body: JSON.stringify(body),
    });
}

function put<T>(url: string, body?: unknown) {
    return request<T>(url, {
        method: "PUT",
        body: JSON.stringify(body),
    });
}

function del<T>(url: string) { //delete is already a different thing in JS/TS, so im naming it this instead
    return request<T>(url, {
        method: "DELETE",
    });
}

export const httpClient = {
    get,
    post,
    put,
    delete: del,
};