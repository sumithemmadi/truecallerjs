interface ApiErrorBody {
    status?: number;
    message?: string;
    nextCallDuration?: number;
    [key: string]: unknown;
}
interface TruecallerApiErrorOptions {
    status?: number;
    retryAfter?: number;
    nextCallDuration?: number;
    body?: unknown;
}
declare class TruecallerApiError extends Error {
    readonly status?: number;
    readonly retryAfter?: number;
    readonly nextCallDuration?: number;
    readonly body?: unknown;
    constructor(message: string, options?: TruecallerApiErrorOptions);
}
declare function createApiError(status: number | undefined, statusText: string | undefined, headers: unknown, data: unknown, fallbackMessage?: string): TruecallerApiError;
declare function normalizeApiError(error: unknown): TruecallerApiError;
export { TruecallerApiError, normalizeApiError, createApiError };
export type { ApiErrorBody, TruecallerApiErrorOptions };
