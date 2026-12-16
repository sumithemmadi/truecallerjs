// MIT License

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

import { parsePhoneNumber } from "awesome-phonenumber";
import { Builder } from "xml2js";
import { jsonToPlainText } from "json-to-plain-text";
import { stringify as yamlStringify } from "json-to-pretty-yaml";
import { countries } from "./data/countries.js";
import { applyAuth, searchBaseUrl, USER_AGENT } from "./network.js";
import { decodeSearchResponse } from "./protobuf.js";
import {
  createApiError,
  normalizeApiError,
  type TruecallerApiError,
} from "./errors.js";

interface Address {
  type?: string;
  street?: string;
  zipCode?: string;
  city?: string;
  area?: string;
  countryCode?: string;
  timeZone?: string;
  latitude?: number;
  longitude?: number;
}

interface InternetAddress {
  id?: string;
  service?: string;
  caption?: string;
  type?: string;
}

interface CountryDetails {
  name: string;
  native: string;
  phone: number[];
  continent: string;
  capital: string;
  currency: string[];
  languages: string[];
  flag: string;
  flagURL: string;
}

interface Data {
  name?: string;
  altName?: string;
  addresses?: Address[];
  internetAddresses?: InternetAddress[];
  [key: string]: unknown;
}

interface SearchData {
  number: string;
  countryCode: string;
  installationId: string;
  type?: string | number;
  domain?: string;
  token?: string;
  /** Number of retries on HTTP 429 rate limits. Defaults to 0. */
  retry?: number;
}

interface BulkSearchData {
  data: Data[];
}

function searchHeaders(): Record<string, string> {
  return {
    "accept-encoding": "gzip",
    "user-agent": USER_AGENT,
    Accept: "application/x-protobuf",
  };
}

function configuredCountryCode(
  countryCode: string | undefined,
  fallback: string | undefined,
): string {
  return String(countryCode || fallback || "").toUpperCase();
}

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function fetchSearch(
  baseUrl: string,
  path: string,
  params: Record<string, string | number>,
  headers: Record<string, string>,
): Promise<Uint8Array> {
  const url = new URL(`${baseUrl}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers,
    });
  } catch (error: unknown) {
    throw normalizeApiError(error);
  }

  const body = new Uint8Array(await response.arrayBuffer());
  if (!response.ok) {
    throw createApiError(
      response.status,
      response.statusText,
      response.headers,
      body,
    );
  }
  return body;
}

class Format {
  private data: BulkSearchData;

  constructor(data: BulkSearchData) {
    this.data = data;
  }

  public json(): BulkSearchData {
    return this.data;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public xml(color = false): string {
    const builder = new Builder();
    const xml = builder.buildObject(JSON.parse(JSON.stringify(this.json())));
    return xml;
  }

  public yaml(color = false): string {
    return yamlStringify(JSON.parse(JSON.stringify(this.json())), color);
  }

  public text(color = false, space = false): string {
    const options = {
      color: color, // Whether to apply colors to the output or not
      spacing: space, // Whether to include spacing after colons or not
      squareBracketsForArray: false, // Whether to use square brackets for arrays or not
      doubleQuotesForKeys: false, // Whether to use double quotes for object keys or not
      doubleQuotesForValues: false, // Whether to use double quotes for object values or not
    };
    return jsonToPlainText(JSON.parse(JSON.stringify(this.json())), options);
  }

  public getName(): string {
    return this.json()?.data[0]?.name || "unknown name";
  }

  public getAlternateName(): string {
    return this.json()?.data[0]?.altName || "no alternate name";
  }

  public getAddresses(): Address[] {
    return this.json()?.data[0]?.addresses || [];
  }

  public getEmailId(): string {
    const data = this.json()?.data;
    if (data && data.length > 0) {
      const internetAddresses = data[0]?.internetAddresses;
      if (internetAddresses && internetAddresses.length > 0) {
        const id = internetAddresses[0]?.id;
        if (id) {
          return id;
        }
      }
    }
    return "unknown email";
  }

  public getCountryDetails(): CountryDetails {
    const data = this.json()?.data;
    if (data && data.length > 0) {
      const addresses = data[0]?.addresses;
      if (addresses && addresses.length > 0) {
        const countryCode = addresses[0]?.countryCode;
        if (countryCode) {
          return countries[countryCode];
        }
      }
    }
    return {
      name: "unknown",
      native: "unknwon",
      phone: [],
      continent: "unknwon",
      capital: "unknwon",
      currency: ["unknwon"],
      languages: ["unknwon"],
      flag: "🇦🇩",
      flagURL: "unknwon",
    };
  }
}

/**
 * Searching phone number on truecallerjs
 * @var response => {...}
 * @method response.json(color) JSON response.
 * @method response.xml(color)  XML output.
 * @method response.yaml(color) YAML output.
 * @method response.html(color) HTML output.
 * @method response.text(color,space) JSON response.
 * @method response.getName() => "Sumith Emmadi"
 * @method response.getAlternateName() => "sumith"
 * @method response.getAddresses() => {....}
 * @method response.getEmailId() => sumithemmadi244@gmail.com
 * @method response.getCountryDetails() => {...}
 * @name search
 * @function truecallerjs.search(search_data)
 * @return {Object} It contains details of the phone number
 */
async function search(searchData: SearchData): Promise<Format> {
  const phoneNumber = parsePhoneNumber(searchData.number, {
    regionCode: searchData.countryCode,
  });
  const query = phoneNumber?.valid
    ? phoneNumber.number.e164
    : searchData.number;
  const countryCode = configuredCountryCode(
    searchData.countryCode,
    phoneNumber?.regionCode,
  );

  const auth = applyAuth(
    searchHeaders(),
    {
      q: query,
      countryCode,
      type: String(searchData.type ?? 2),
    },
    searchData.token ?? searchData.installationId,
  );

  const baseUrl = searchBaseUrl(searchData.domain);
  const retries = Math.max(0, searchData.retry ?? 0);

  for (let attempt = 0; ; attempt += 1) {
    try {
      const body = await fetchSearch(
        baseUrl,
        "/v2/search",
        auth.params,
        auth.headers,
      );
      const contacts = decodeSearchResponse(body);
      return new Format({ data: contacts as unknown as Data[] });
    } catch (error: unknown) {
      const apiError = error as TruecallerApiError;
      if (apiError.status === 429 && attempt < retries) {
        const retrySeconds =
          apiError.retryAfter ??
          apiError.nextCallDuration ??
          Math.min(2 ** attempt, 8);
        await sleep(Math.min(retrySeconds * 1000, 60_000));
        continue;
      }
      throw apiError;
    }
  }
}

/**
 * Bulk search on truecallerjs
 * @name bulkSearch
 * @function truecallerjs.bulkSearch(phoneNumbers,countryCode,installationId)
 * @param {String} phoneNumbers phone number separted with coma.
 * @param {String} installationId 6-digits OTP .
 * @return {Object} It contains phone numbers information in a array
 */
async function bulkSearch(
  phoneNumbers: string,
  regionCode: string,
  installationId: string,
  domain?: string,
): Promise<BulkSearchData> {
  const query = phoneNumbers
    .split(",")
    .map((number) => number.trim())
    .filter((number) => number.length > 0)
    .map((number) => {
      const pn = parsePhoneNumber(number, { regionCode });
      return pn?.valid ? pn.number.e164 : number;
    })
    .join(",");

  const auth = applyAuth(
    searchHeaders(),
    {
      q: query,
      countryCode: configuredCountryCode(regionCode, undefined),
      type: "14",
    },
    installationId,
  );

  try {
    const body = await fetchSearch(
      searchBaseUrl(domain),
      "/v2/bulk",
      auth.params,
      auth.headers,
    );
    const contacts = decodeSearchResponse(body);
    return { data: contacts as unknown as Data[] };
  } catch (error: unknown) {
    throw normalizeApiError(error);
  }
}

export { search, bulkSearch };
export type { SearchData, BulkSearchData, Data, Address, InternetAddress };
