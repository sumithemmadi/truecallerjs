"use strict";
// MIT License
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyAuth = exports.baseHeaders = exports.buildInstallationDetails = exports.generateDeviceId = exports.getPrivacyRegion = exports.searchBaseUrl = exports.accountBaseUrl = exports.getKnownDomainForCountry = exports.normalizeDomain = exports.USER_AGENT = exports.DEFAULT_OS_VERSION = exports.CLIENT_SECRET = exports.APP_STORE = exports.APP_BUILD_VERSION = exports.APP_MINOR_VERSION = exports.APP_MAJOR_VERSION = exports.APP_VERSION_CODE = exports.APP_VERSION = void 0;
// Copyright (c) 2021 Emmadi Sumith Kumar
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
exports.APP_VERSION = "26.49.9";
exports.APP_VERSION_CODE = 2649009;
exports.APP_MAJOR_VERSION = 26;
exports.APP_MINOR_VERSION = 49;
exports.APP_BUILD_VERSION = 9;
exports.APP_STORE = "GOOGLE_PLAY";
exports.CLIENT_SECRET = "lvc22mp3l1sfv6ujg83rd17btt";
exports.DEFAULT_OS_VERSION = "10";
exports.USER_AGENT = `Truecaller/${exports.APP_VERSION} (Android;${exports.DEFAULT_OS_VERSION})`;
const REGION_1_COUNTRIES = new Set([
    "AT",
    "BE",
    "BG",
    "HR",
    "CY",
    "CZ",
    "DK",
    "EE",
    "FI",
    "FR",
    "DE",
    "GR",
    "HU",
    "IE",
    "IT",
    "LV",
    "LT",
    "LU",
    "MT",
    "NL",
    "PL",
    "PT",
    "RO",
    "SK",
    "SI",
    "ES",
    "SE",
    "UK",
    "GB",
    "LI",
    "NO",
    "CH",
    "AD",
    "FO",
    "GI",
    "GG",
    "IM",
    "JE",
    "MC",
    "SM",
    "SJ",
    "VA",
    "AX",
]);
/**
 * Maps the domain value returned by the account API / KnownDomain enum
 * to the regional endpoint variant.
 */
function normalizeDomain(domain) {
    if (!domain) {
        return undefined;
    }
    const value = String(domain).trim().toLowerCase();
    if (value === "eu" || value === "region-1" || value === "domain_region_1") {
        return "eu";
    }
    if (value === "noneu" ||
        value === "region-2" ||
        value === "domain_other_regions") {
        return "noneu";
    }
    return undefined;
}
exports.normalizeDomain = normalizeDomain;
/**
 * Resolves the KnownDomain equivalent used by jsg.b from a country code.
 * Region-1 countries use the EU domain, everything else uses noneu.
 */
function getKnownDomainForCountry(countryCode) {
    return REGION_1_COUNTRIES.has(String(countryCode ?? "").toUpperCase())
        ? "eu"
        : "noneu";
}
exports.getKnownDomainForCountry = getKnownDomainForCountry;
/**
 * KnownEndpoints.ACCOUNT regional host. The plain account.truecaller.com
 * hostname (KnownEndpoints.url()) does not resolve; the app routes to the
 * regional host through KnownDomain (account-eu / account-noneu).
 */
function accountBaseUrl(domain) {
    const normalized = normalizeDomain(domain) ?? "noneu";
    if (normalized === "eu") {
        return "https://account-eu.truecaller.com";
    }
    return "https://account-noneu.truecaller.com";
}
exports.accountBaseUrl = accountBaseUrl;
/**
 * KnownEndpoints.SEARCH base URL. Without an explicit domain the plain
 * search5.truecaller.com host is used; regional domains rewrite to
 * search5-eu / search5-noneu.
 */
function searchBaseUrl(domain) {
    const normalized = normalizeDomain(domain);
    if (normalized === "eu") {
        return "https://search5-eu.truecaller.com";
    }
    if (normalized === "noneu") {
        return "https://search5-noneu.truecaller.com";
    }
    return "https://search5.truecaller.com";
}
exports.searchBaseUrl = searchBaseUrl;
/**
 * Privacy region sent in SendTokenRequestDto. Mirrors wry.f -> ko00 rules.
 */
function getPrivacyRegion(countryCode) {
    const country = String(countryCode ?? "").toUpperCase();
    if (country === "ZA") {
        return "region-za";
    }
    if (country === "BR") {
        return "region-br";
    }
    if (REGION_1_COUNTRIES.has(country)) {
        return "region-1";
    }
    return "region-2";
}
exports.getPrivacyRegion = getPrivacyRegion;
function generateDeviceId(length = 16) {
    const chars = "0123456789abcdef";
    let result = "";
    for (let i = 0; i < length; i += 1) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}
exports.generateDeviceId = generateDeviceId;
function buildInstallationDetails(device, options) {
    return {
        language: options?.language ?? "en",
        device: {
            deviceId: options?.deviceId ?? generateDeviceId(16),
            osName: "Android",
            osVersion: options?.osVersion ?? exports.DEFAULT_OS_VERSION,
            manufacturer: device.manufacturer,
            model: device.model,
            language: options?.language ?? "en",
            mobileServices: ["GMS"],
        },
        app: {
            majorVersion: exports.APP_MAJOR_VERSION,
            minorVersion: exports.APP_MINOR_VERSION,
            buildVersion: exports.APP_BUILD_VERSION,
            store: exports.APP_STORE,
            updatedStore: exports.APP_STORE,
        },
        storeVersion: {
            majorVersion: exports.APP_MAJOR_VERSION,
            minorVersion: exports.APP_MINOR_VERSION,
            buildVersion: exports.APP_BUILD_VERSION,
        },
    };
}
exports.buildInstallationDetails = buildInstallationDetails;
function baseHeaders(extra) {
    return {
        "content-type": "application/json; charset=UTF-8",
        "accept-encoding": "gzip",
        "user-agent": exports.USER_AGENT,
        clientSecret: exports.CLIENT_SECRET,
        ...extra,
    };
}
exports.baseHeaders = baseHeaders;
/**
 * Mirrors zh4: the bearer header and encoding=json are attached together,
 * and only when a token is available.
 */
function applyAuth(headers, params, token) {
    if (!token) {
        return { headers, params };
    }
    return {
        headers: {
            ...headers,
            Authorization: `Bearer ${token}`,
        },
        params: {
            ...params,
            encoding: "json",
        },
    };
}
exports.applyAuth = applyAuth;
