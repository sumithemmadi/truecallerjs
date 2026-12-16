interface TemporaryTokenResponse {
    token?: string | null;
    ttl?: number | null;
}
interface CheckCredentialsOptions {
    reason?: "received_unauthorized" | "restored_from_account_manager" | "restored_from_autobackup" | "restored_from_file";
    deviceId?: string;
    model?: string;
    manufacturer?: string;
    domain?: string;
}
interface CheckCredentialsResponse {
    domain?: string | null;
    installationId?: string | null;
    ttl?: number | null;
    nextCallDuration?: number | null;
    nextSuspensionCheck?: unknown;
    suspended?: boolean | null;
    userId?: number | null;
    [key: string]: unknown;
}
interface ExchangeCredentialsResponse {
    domain?: string | null;
    installationId?: string | null;
    state?: string | null;
    ttl?: number | null;
    [key: string]: unknown;
}
/**
 * Mirrors v670: GET /v1/token/crossDomain
 */
declare function getCrossDomainToken(installationId: string, domain?: string): Promise<TemporaryTokenResponse>;
/**
 * Mirrors db.a / fb.m: POST /v2.2/credentials/check
 */
declare function checkCredentials(installationId: string, options?: CheckCredentialsOptions): Promise<CheckCredentialsResponse>;
/**
 * Mirrors db.c / fb.i: POST /v1/credentials/exchange
 */
declare function exchangeCredentials(installationId: string, domain?: string): Promise<ExchangeCredentialsResponse>;
export { getCrossDomainToken, checkCredentials, exchangeCredentials, };
export type { TemporaryTokenResponse, CheckCredentialsOptions, CheckCredentialsResponse, ExchangeCredentialsResponse, };
