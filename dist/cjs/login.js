"use strict";
// MIT License
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;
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
const axios_1 = __importDefault(require("axios"));
const awesome_phonenumber_1 = require("awesome-phonenumber");
const phones_js_1 = require("./data/phones.js");
const network_js_1 = require("./network.js");
/**
 * Login to Truecaller.
 *
 * @param {string} phoneNumber - Phone number in international format.
 * @param {LoginOptions} options - Optional device/domain overrides.
 * @returns {Promise<LoginResponse>} - Promise that resolves to the login response containing the requestId used for OTP verification.
 */
async function login(phoneNumber, options = {}) {
    const pn = (0, awesome_phonenumber_1.parsePhoneNumber)(phoneNumber);
    if (!pn?.valid) {
        throw new Error("Invalid phone number.");
    }
    const domain = options.domain ?? (0, network_js_1.getKnownDomainForCountry)(pn.regionCode);
    const postUrl = `${(0, network_js_1.accountBaseUrl)(domain)}/v3/sendOnboardingOtp`;
    const data = {
        phoneNumber: pn.number.significant,
        countryCode: pn.regionCode,
        dialingCode: pn.countryCode,
        sequenceNo: options.sequenceNo ?? 1,
        changeNumber: options.changeNumber ?? false,
        region: (0, network_js_1.getPrivacyRegion)(pn.regionCode),
        installationDetails: (0, network_js_1.buildInstallationDetails)(phones_js_1.device, {
            deviceId: options.deviceId,
            osVersion: options.osVersion,
        }),
    };
    const headers = (0, network_js_1.baseHeaders)();
    if (options.tcToken) {
        headers["X-TC-Token"] = options.tcToken;
    }
    const auth = (0, network_js_1.applyAuth)(headers, {}, options.token);
    const res = await (0, axios_1.default)({
        method: "POST",
        headers: auth.headers,
        params: auth.params,
        url: postUrl,
        data,
    });
    return res.data;
}
exports.login = login;
