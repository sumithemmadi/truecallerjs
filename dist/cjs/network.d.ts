export declare const APP_VERSION = "26.49.9";
export declare const APP_VERSION_CODE = 2649009;
export declare const APP_MAJOR_VERSION = 26;
export declare const APP_MINOR_VERSION = 49;
export declare const APP_BUILD_VERSION = 9;
export declare const APP_STORE = "GOOGLE_PLAY";
export declare const CLIENT_SECRET = "lvc22mp3l1sfv6ujg83rd17btt";
export declare const DEFAULT_OS_VERSION = "10";
export declare const USER_AGENT: string;
export type KnownDomain = "eu" | "noneu";
/**
 * Maps the domain value returned by the account API / KnownDomain enum
 * to the regional endpoint variant.
 */
export declare function normalizeDomain(domain?: string | null): KnownDomain | undefined;
/**
 * Resolves the KnownDomain equivalent used by jsg.b from a country code.
 * Region-1 countries use the EU domain, everything else uses noneu.
 */
export declare function getKnownDomainForCountry(countryCode?: string | null): KnownDomain;
/**
 * KnownEndpoints.ACCOUNT regional host. The plain account.truecaller.com
 * hostname (KnownEndpoints.url()) does not resolve; the app routes to the
 * regional host through KnownDomain (account-eu / account-noneu).
 */
export declare function accountBaseUrl(domain?: string | null): string;
/**
 * KnownEndpoints.SEARCH base URL. Without an explicit domain the plain
 * search5.truecaller.com host is used; regional domains rewrite to
 * search5-eu / search5-noneu.
 */
export declare function searchBaseUrl(domain?: string | null): string;
/**
 * Privacy region sent in SendTokenRequestDto. Mirrors wry.f -> ko00 rules.
 */
export declare function getPrivacyRegion(countryCode?: string | null): string;
export declare function generateDeviceId(length?: number): string;
export interface DeviceInfo {
    manufacturer: string;
    model: string;
}
export interface InstallationDetails {
    language: string;
    device: {
        deviceId: string;
        osName: string;
        osVersion: string;
        manufacturer: string;
        model: string;
        language: string;
        simSerials?: string[];
        mobileServices: string[];
        extVerificationAppInstalled?: string[] | null;
    };
    app: {
        majorVersion: number;
        minorVersion: number;
        buildVersion: number;
        store: string;
        updatedStore?: string;
    };
    storeVersion: {
        majorVersion: number;
        minorVersion: number;
        buildVersion: number;
    };
    sims?: unknown[] | null;
}
export declare function buildInstallationDetails(device: DeviceInfo, options?: {
    deviceId?: string;
    osVersion?: string;
    language?: string;
}): InstallationDetails;
export declare function baseHeaders(extra?: Record<string, string>): Record<string, string>;
/**
 * Mirrors zh4: the bearer header and encoding=json are attached together,
 * and only when a token is available.
 */
export declare function applyAuth(headers: Record<string, string>, params: Record<string, string | number>, token?: string | null): {
    headers: Record<string, string>;
    params: Record<string, string | number>;
};
