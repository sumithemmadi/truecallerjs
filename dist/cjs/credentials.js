"use strict";
// MIT License
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.exchangeCredentials = exports.checkCredentials = exports.getCrossDomainToken = void 0;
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
const phones_js_1 = require("./data/phones.js");
const network_js_1 = require("./network.js");
/**
 * Mirrors v670: GET /v1/token/crossDomain
 */
async function getCrossDomainToken(installationId, domain) {
    const auth = (0, network_js_1.applyAuth)((0, network_js_1.baseHeaders)(), {}, installationId);
    const res = await axios_1.default.get(`${(0, network_js_1.accountBaseUrl)(domain)}/v1/token/crossDomain`, {
        headers: auth.headers,
        params: auth.params,
    });
    return res.data;
}
exports.getCrossDomainToken = getCrossDomainToken;
/**
 * Mirrors db.a / fb.m: POST /v2.2/credentials/check
 */
async function checkCredentials(installationId, options = {}) {
    const auth = (0, network_js_1.applyAuth)((0, network_js_1.baseHeaders)(), {}, installationId);
    const res = await axios_1.default.post(`${(0, network_js_1.accountBaseUrl)(options.domain)}/v2.2/credentials/check`, {
        reason: options.reason ?? "received_unauthorized",
        device: {
            deviceId: options.deviceId ?? (0, network_js_1.generateDeviceId)(16),
            model: options.model ?? phones_js_1.device.model,
            manufacturer: options.manufacturer ?? phones_js_1.device.manufacturer,
        },
        endpoint: null,
    }, {
        headers: auth.headers,
        params: auth.params,
    });
    return res.data;
}
exports.checkCredentials = checkCredentials;
/**
 * Mirrors db.c / fb.i: POST /v1/credentials/exchange
 */
async function exchangeCredentials(installationId, domain) {
    const res = await axios_1.default.post(`${(0, network_js_1.accountBaseUrl)(domain)}/v1/credentials/exchange`, { installationId }, { headers: (0, network_js_1.baseHeaders)() });
    return res.data;
}
exports.exchangeCredentials = exchangeCredentials;
