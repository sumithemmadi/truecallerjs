interface LoginResponse {
    status: number;
    message?: string | null;
    domain?: string | null;
    parsedPhoneNumber?: number | null;
    parsedCountryCode?: string | null;
    requestId?: string | null;
    method?: string | null;
    tokenTtl?: number | null;
    ttl?: number | null;
    pattern?: string | null;
    installationId?: string | null;
    userId?: number | null;
    suspended?: boolean | null;
    phones?: unknown[];
    accessTokenDetails?: unknown;
    [key: string]: unknown;
}
interface LoginOptions {
    domain?: string;
    deviceId?: string;
    osVersion?: string;
    sequenceNo?: number;
    changeNumber?: boolean;
    tcToken?: string;
    token?: string;
}
/**
 * Login to Truecaller.
 *
 * @param {string} phoneNumber - Phone number in international format.
 * @param {LoginOptions} options - Optional device/domain overrides.
 * @returns {Promise<LoginResponse>} - Promise that resolves to the login response containing the requestId used for OTP verification.
 */
declare function login(phoneNumber: string, options?: LoginOptions): Promise<LoginResponse>;
export { login };
export type { LoginOptions, LoginResponse };
