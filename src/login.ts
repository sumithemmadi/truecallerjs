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

import axios from "axios";
import { parsePhoneNumber } from "awesome-phonenumber";
import { device } from "./data/phones.js";
import {
  accountBaseUrl,
  applyAuth,
  baseHeaders,
  buildInstallationDetails,
  getKnownDomainForCountry,
  getPrivacyRegion,
} from "./network.js";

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
async function login(
  phoneNumber: string,
  options: LoginOptions = {},
): Promise<LoginResponse> {
  const pn = parsePhoneNumber(phoneNumber);

  if (!pn?.valid) {
    throw new Error("Invalid phone number.");
  }

  const domain = options.domain ?? getKnownDomainForCountry(pn.regionCode);
  const postUrl = `${accountBaseUrl(domain)}/v3/sendOnboardingOtp`;

  const data = {
    phoneNumber: pn.number.significant,
    countryCode: pn.regionCode,
    dialingCode: pn.countryCode,
    sequenceNo: options.sequenceNo ?? 1,
    changeNumber: options.changeNumber ?? false,
    region: getPrivacyRegion(pn.regionCode),
    installationDetails: buildInstallationDetails(device, {
      deviceId: options.deviceId,
      osVersion: options.osVersion,
    }),
  };

  const headers = baseHeaders();
  if (options.tcToken) {
    headers["X-TC-Token"] = options.tcToken;
  }
  const auth = applyAuth(headers, {}, options.token);

  const res = await axios({
    method: "POST",
    headers: auth.headers,
    params: auth.params,
    url: postUrl,
    data,
  });
  return res.data as LoginResponse;
}

export { login };
export type { LoginOptions, LoginResponse };
