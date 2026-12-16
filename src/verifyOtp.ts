/* eslint-disable @typescript-eslint/no-explicit-any */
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
import axios, { AxiosRequestConfig } from "axios";
import { accountBaseUrl, baseHeaders } from "./network.js";

/**
 * Verifying mobile number with OTP
 *
 * @name truecallerjs.verifyOtp
 * @function verifyOtp
 * @param {string} phonenumber - Phone number in international format.
 * @param {Object} json_data - JSON response of the login(phonenumber) function.
 * @param {string} otp - 6-digit OTP.
 * @returns {Promise<Object>} - JSON output containing the installationId.
 *
 * Follow this documentation for more details: https://github.com/sumithemmadi/truecallerjs/tree/main/docs
 */
async function verifyOtp(
  phonenumber: string,
  json_data: any,
  otp: string,
): Promise<object> {
  const pn = parsePhoneNumber(phonenumber);
  if (!pn.valid) {
    throw new Error("Phone number should be in international format.");
  }
  const postData = {
    requestId: json_data.requestId,
    phoneNumber: pn.number.significant,
    countryCode: pn.regionCode,
    dialingCode: pn.countryCode,
    token: otp,
    verifiedSim: null,
    simSubscriptionIds: [],
  };

  const options: AxiosRequestConfig = {
    method: "POST",
    headers: baseHeaders(),
    url: `${accountBaseUrl(json_data?.domain)}/v1/verifyOnboardingOtp`,
    data: postData,
  };

  const res = await axios(options);
  return res.data;
}

export { verifyOtp };
