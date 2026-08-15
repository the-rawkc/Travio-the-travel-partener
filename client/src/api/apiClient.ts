import { useAuthStore } from '../store/useAuthStore';

let base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
// If client URL does not end with '/api/v1', append it automatically
if (base && !base.includes('/api/v1')) {
    base = base.endsWith('/') ? `${base}api/v1` : `${base}/api/v1`;
}

const API_BASE_URL = base;

export class ApiError extends Error {
    public statusCode: number;
    public data: any;

    constructor(message: string, statusCode: number, data: any = null) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.data = data;
    }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    // Strip trailing slash from API_BASE_URL to avoid double-slashes with path
    const cleanBase = API_BASE_URL.replace(/\/$/, '');
    const url = `${cleanBase}${path}`;
    const headers = new Headers(options.headers || {});

    // Automatically append content-type headers unless it is form data
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    // Inject authentication header from useAuthStore
    const token = useAuthStore.getState().accessToken;
    if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const config: RequestInit = {
        ...options,
        headers,
    };

    try {
        const response = await fetch(url, config);

        // Parse response body
        let responseData: any = null;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            responseData = await response.json();
        } else {
            responseData = await response.text();
        }

        if (!response.ok) {
            // Auto logout on token authentication expirations
            if (response.status === 401) {
                useAuthStore.getState().clearAuth();
            }
            throw new ApiError(
                responseData?.message || `Request failed with status ${response.status}`,
                response.status,
                responseData
            );
        }

        return responseData as T;
    } catch (error: any) {
        if (error instanceof ApiError) {
            throw error;
        }
        // Network or other fetch/json errors
        throw new ApiError(error.message || 'Network connectivity link failed', 500);
    }
}

export const apiClient = {
    get: <T>(path: string, options?: RequestInit) => request<T>(path, { ...options, method: 'GET' }),
    post: <T>(path: string, body?: any, options?: RequestInit) =>
        request<T>(path, {
            ...options,
            method: 'POST',
            body: body instanceof FormData ? body : JSON.stringify(body),
        }),
    put: <T>(path: string, body?: any, options?: RequestInit) =>
        request<T>(path, {
            ...options,
            method: 'PUT',
            body: body instanceof FormData ? body : JSON.stringify(body),
        }),
    delete: <T>(path: string, options?: RequestInit) => request<T>(path, { ...options, method: 'DELETE' }),
};
