export interface ApiError {
    status: number;
    message: string;
}

export interface ApiResponse<T> {
    data: T;
    etag?: string | null;
    headers: Headers;
}