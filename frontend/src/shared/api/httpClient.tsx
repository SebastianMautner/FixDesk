import { API_BASE_URL } from "./config";
import type { ApiError, ApiResponse } from "./types";

async function request<T>(
    endpoint: string,
    options: RequestInit = {},
): Promise<ApiResponse<T>> {

    let response: Response;

    const url = 
        `${API_BASE_URL.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;

    const headers = {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
    };
    try {
        response = await fetch(url, {
            ...options,
            headers,
        });
    }
    catch (error){
        throw {
            status: 0,
            message: "Network error",
        } satisfies ApiError;
    }

    const etag = response.headers.get("ETag");

    if (!response.ok) {
        let message = response.statusText;

        try {
            const contentType = response.headers.get("content-type");

            if (contentType?.includes("application/json")) {
                const errorBody = await response.json();
                message = errorBody.message ?? message;
            } 
            else {
                message = await response.text();
            }
        }
        catch {
            //ignore parsing errors
        }

        throw {
                status: 0,
                message: "Server error",
            } satisfies ApiError;

    }

    if (response.status === 204) {
        return {
            data: undefined as T,
            etag,
            headers: response.headers,
        };
    }

    const contentLength = response.headers.get("content-length");
    const contentType = response.headers.get("content-type");

    if (
        contentLength === "0" ||
        !contentType?.includes("application/json")
    ) {
        return {
            data: undefined as T,
            etag,
            headers: response.headers,
        };
    }

    const data = await response.json();

    return {
        data,
        etag,
        headers: response.headers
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
        body: JSON.stringify(body)});
}

function put<T>(
    url: string,
    body?: unknown,
    etag?: string) {
    return request<T>(url, {
        method: "PUT",
        body: JSON.stringify(body),
        headers: etag
            ? { "If-Match": etag }
            : undefined,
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

export function parseLinks(header: string | null): Record<string, string> {
    const result: Record<string, string> = {};

    if (!header) return result;

    for (const part of header.split(",")) {
        const match = part.match(/<([^>]+)>;\s*rel="([^"]+)"/);

        if (match) {
            result[match[2]] = match[1];
        }
    }

    return result;
}