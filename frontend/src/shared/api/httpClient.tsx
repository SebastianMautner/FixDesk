import { API_BASE_URL } from "./config";
import type { ApiError, ApiResponse } from "./types";

function buildApiUrl(endpoint: string) {
    const baseUrl = new URL(API_BASE_URL);
    const isAbsoluteEndpoint = /^https?:\/\//i.test(endpoint);
    const url = isAbsoluteEndpoint
        ? new URL(endpoint)
        : new URL(
            `${baseUrl.pathname.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`,
            baseUrl.origin,
        );

    if (url.origin !== baseUrl.origin) {
        throw {
            status: 0,
            message: "Blocked cross-origin API request",
        } satisfies ApiError;
    }

    return url.toString();
}

function readErrorMessage(errorBody: unknown, fallback: string) {
    if (
        typeof errorBody === "object" &&
        errorBody !== null &&
        "message" in errorBody &&
        typeof errorBody.message === "string"
    ) {
        return errorBody.message;
    }

    return fallback;
}

async function request<T>(
    endpoint: string,
    options: RequestInit = {},
): Promise<ApiResponse<T>> {
    let response: Response;
    const url = buildApiUrl(endpoint);
    const headers = new Headers(options.headers);

    if (options.body !== undefined && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    try {
        response = await fetch(url, {
            ...options,
            headers,
        });
    } catch {
        throw {
            status: 0,
            message: "Network error",
        } satisfies ApiError;
    }

    const etag = response.headers.get("ETag");

    if (!response.ok) {
        let message = response.statusText || "Server error";

        try {
            const contentType = response.headers.get("content-type");

            if (contentType?.includes("application/json")) {
                message = readErrorMessage(await response.json(), message);
            } else {
                const text = await response.text();
                message = text || message;
            }
        } catch {
            // Keep the fallback message if the error response cannot be parsed.
        }

        throw {
            status: response.status,
            message,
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
        headers: response.headers,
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
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

function put<T>(url: string, body?: unknown, etag?: string) {
    return request<T>(url, {
        method: "PUT",
        body: body === undefined ? undefined : JSON.stringify(body),
        headers: etag ? { "If-Match": etag } : undefined,
    });
}

function del<T>(url: string) {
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
