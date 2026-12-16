#!/usr/bin/env node
"use strict";
/*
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
*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const yargs_1 = __importDefault(require("yargs"));
const helpers_1 = require("yargs/helpers");
const fs_1 = __importDefault(require("fs"));
const chalk_1 = __importDefault(require("chalk"));
const path_1 = __importDefault(require("path"));
const inquirer_1 = __importDefault(require("inquirer"));
const awesome_phonenumber_1 = require("awesome-phonenumber");
const os_1 = __importDefault(require("os"));
const login_js_1 = require("./login.js");
const verifyOtp_js_1 = require("./verifyOtp.js");
const search_js_1 = require("./search.js");
const json_colorizer_1 = __importDefault(require("json-colorizer"));
const homePath = os_1.default.homedir();
const truecallerjsAuthDirPath = path_1.default.join(homePath, ".config", "truecallerjs");
const requestFilePath = path_1.default.join(truecallerjsAuthDirPath, "request.json");
const authKeyFilePath = path_1.default.join(truecallerjsAuthDirPath, "authkey.json");
const runCLI = async () => {
    const args = (0, yargs_1.default)((0, helpers_1.hideBin)(process.argv))
        .usage("Usage: \n$0  login (Login to truecaller).\n$0  login -i (Import InstallationId).\n$0 -s [number] (command to search a number).")
        .option("search", {
        alias: "s",
        description: "To search caller name and related information of a number",
    })
        .option("raw", {
        alias: "r",
        description: "Print's raw output",
        type: "boolean",
    })
        .option("bulksearch", {
        alias: "bs",
        description: "Make a bulk number search",
    })
        .option("name", {
        alias: "n",
        description: "Print's user name of phone number ",
        type: "boolean",
    })
        .option("email", {
        alias: "e",
        description: "Print's email assigned to the phonenumber",
        type: "boolean",
    })
        .option("json", {
        description: "print's  output in json",
        type: "boolean",
    })
        .option("xml", {
        description: "print's  output in XML",
        type: "boolean",
    })
        .option("yaml", {
        description: "Print's  output in YAML",
        type: "boolean",
    })
        .option("text", {
        description: "Print's  output as plain text(TXT)",
        type: "boolean",
    })
        .option("nc", {
        alias: "no_color",
        description: "Print without color",
        type: "boolean",
    })
        .option("installationid", {
        alias: "i",
        description: "Show your InstallationId (use with login to import and save one)",
        type: "boolean",
    })
        .option("verbose", {
        alias: "v",
        description: "Show additional information",
        type: "count",
    })
        .help()
        .alias("help", "h")
        .parseSync();
    if (args._.includes("login") && !args.s && !args.bs) {
        // Create the auth directory for truecallerjs if it doesn't exist
        if (!fs_1.default.existsSync(truecallerjsAuthDirPath)) {
            try {
                fs_1.default.mkdirSync(truecallerjsAuthDirPath, { recursive: true });
            }
            catch (error) {
                console.log(error);
                process.exit(1);
            }
        }
        // Starts here
        if (args._[0] === "login" && args._.length <= 2) {
            if (args.i) {
                const imported = await inquirer_1.default.prompt({
                    type: "input",
                    name: "installationId",
                    message: "Enter your InstallationId :",
                    validate: async (input) => {
                        const value = String(input).trim();
                        if (value.length === 0) {
                            return "InstallationId cannot be empty.";
                        }
                        if (/\s/.test(value)) {
                            return "InstallationId cannot contain spaces.";
                        }
                        return true;
                    },
                });
                const installationId = String(imported.installationId).trim();
                let existing = {};
                if (fs_1.default.existsSync(authKeyFilePath)) {
                    try {
                        existing = JSON.parse(fs_1.default.readFileSync(authKeyFilePath, "utf8"));
                    }
                    catch {
                        existing = {};
                    }
                }
                fs_1.default.writeFileSync(authKeyFilePath, JSON.stringify({ ...existing, installationId }, null, 3));
                console.log(chalk_1.default.green("InstallationId saved successfully."));
                return;
            }
            console.log(chalk_1.default.yellow.bold("Login\n\n Enter mobile number in International Format\n Example : ") +
                chalk_1.default.magenta("+919912345678") +
                ".\n");
            const inputNumber = await inquirer_1.default.prompt({
                type: "input",
                name: "phonenumber",
                message: "Enter your phone number :",
                validate: async (input) => {
                    const check = (0, awesome_phonenumber_1.parsePhoneNumber)(input);
                    if (input !== (check?.number?.e164 ?? "")) {
                        return "Enter a valid phone number in International Format";
                    }
                    if (!check?.valid) {
                        return "Invalid Phone Number";
                    }
                    return true;
                },
            });
            const pn = (0, awesome_phonenumber_1.parsePhoneNumber)(inputNumber.phonenumber);
            let response;
            let new_req = true;
            if (fs_1.default.existsSync(requestFilePath)) {
                const fileData = JSON.parse(fs_1.default.readFileSync(requestFilePath, "utf8"));
                if ("parsedPhoneNumber" in fileData &&
                    `+${fileData.parsedPhoneNumber}` == pn?.number?.e164) {
                    console.log(chalk_1.default.magenta("\nPrevious request was found for this mobile number.\n"));
                    const x = await inquirer_1.default.prompt({
                        type: "confirm",
                        name: "status",
                        message: "Do you want to enter previous OTP ",
                    });
                    if (x.status) {
                        new_req = false;
                        response = fileData;
                    }
                }
            }
            if (new_req) {
                try {
                    response = await (0, login_js_1.login)(String(pn?.number?.e164));
                    console.log(chalk_1.default.yellow(`Sending OTP to ${chalk_1.default.green(pn?.number?.e164 ?? "")}.`));
                }
                catch (error) {
                    const err = error;
                    console.log(chalk_1.default.red(err?.response?.data?.message ||
                        err?.message ||
                        "An error occurred while sending OTP."));
                    process.exit(1);
                }
            }
            if (response.status == 1 ||
                response.status == 9 ||
                response.message == "Sent") {
                // Otp sent
                try {
                    fs_1.default.writeFileSync(requestFilePath, JSON.stringify(response, null, 4));
                    if (new_req) {
                        console.log(chalk_1.default.green("OTP sent successfully."));
                    }
                    const token = await inquirer_1.default.prompt({
                        type: "input",
                        name: "otp",
                        message: "Enter Received OTP:",
                        validate: async (input) => {
                            const isnum = /^\d+$/.test(String(input));
                            if (input.length !== 6 || !isnum) {
                                return "Enter a valid 6-digit OTP.";
                            }
                            return true;
                        },
                    });
                    const response1 = await (0, verifyOtp_js_1.verifyOtp)(String(pn?.number?.e164), response, token.otp);
                    if (response1.status === 2 && !response1.suspended) {
                        console.log(chalk_1.default.yellow.bold("Your installationId: ") +
                            chalk_1.default.green(response1.installationId));
                        console.log(`This is the installationId: ${chalk_1.default.green(response1.installationId)} used to authenticate with Truecaller.`);
                        // Save the file
                        fs_1.default.writeFileSync(authKeyFilePath, JSON.stringify(response1, null, 3));
                        console.log(chalk_1.default.green("Logged in successfully."));
                        fs_1.default.unlinkSync(requestFilePath);
                    }
                    else if (response1.status === 11) {
                        console.log(chalk_1.default.red("! Invalid OTP"));
                        console.log(`OTP not valid. Enter the 6-digit OTP received on ${pn?.number?.e164}.`);
                    }
                    else if (response1.status === 7) {
                        console.log(chalk_1.default.red("Retries limit exceeded"));
                        console.log(`Retries on secret code reached for ${pn?.number?.e164}.`);
                    }
                    else if (response1.suspended) {
                        console.log(chalk_1.default.red("Oops... Your account is suspended."));
                        console.log("Your account has been suspended by Truecaller.");
                    }
                    else if ("message" in response1) {
                        console.log(chalk_1.default.red(response1.message));
                    }
                    else {
                        console.log(JSON.stringify(response1, null, 4));
                    }
                }
                catch (error) {
                    if (error instanceof Error) {
                        console.log(chalk_1.default.red(error.message));
                    }
                    else {
                        console.log(chalk_1.default.red("An error occurred."));
                    }
                    process.exit(1);
                }
            }
            else if (response.status === 20001 || response.status === 20004) {
                console.log(chalk_1.default.red("Truecaller requires Play Integrity attestation before sending the OTP."));
                console.log(chalk_1.default.yellow("This cannot be completed from Node.js because the token must be generated by Google Play services inside the Android app."));
                if (response.requestId) {
                    console.log(chalk_1.default.gray(`requestId: ${response.requestId}`));
                }
                if (response.message) {
                    console.log(chalk_1.default.gray(`attestation nonce: ${response.message}`));
                }
            }
            else if (response.status == 6 || response.status == 5) {
                if (fs_1.default.existsSync(requestFilePath)) {
                    fs_1.default.unlinkSync(requestFilePath);
                }
                console.log(chalk_1.default.red("You have exceeded the limit of verification attempts.\nPlease try again after some time."));
            }
            else {
                console.log(chalk_1.default.red(response.message));
            }
        }
    }
    else if (args.s && !args.bs && !args._.includes("login") && !args.i) {
        if (!fs_1.default.existsSync(authKeyFilePath)) {
            console.error(chalk_1.default.magenta.bold("Please login to your account."));
            process.exit();
        }
        try {
            const data = fs_1.default.readFileSync(authKeyFilePath, "utf8");
            const jsonAuthKey = JSON.parse(data);
            const countryCode = jsonAuthKey.phones?.[0]?.countryCode ||
                jsonAuthKey.parsedCountryCode ||
                "IN";
            const installationId = jsonAuthKey.installationId;
            const domain = jsonAuthKey.domain ?? undefined;
            const search_result = await (0, search_js_1.search)({
                number: String(args.s),
                countryCode,
                installationId,
                domain,
            });
            if (args.json || args.xml || args.text || args.yaml) {
                if (args.json && !args.xml && !args.text && !args.yaml) {
                    if (args.r) {
                        console.log(!args.nc
                            ? (0, json_colorizer_1.default)(JSON.stringify(search_result.json()), {
                                colors: {
                                    STRING_KEY: "blue",
                                    STRING_LITERAL: "green",
                                    NUMBER_LITERAL: "magenta",
                                },
                            })
                            : JSON.stringify(search_result.json()));
                    }
                    else {
                        console.log(!args.nc
                            ? (0, json_colorizer_1.default)(JSON.stringify(search_result.json()), {
                                pretty: true,
                                colors: {
                                    STRING_KEY: "blue",
                                    STRING_LITERAL: "green",
                                    NUMBER_LITERAL: "magenta",
                                },
                            })
                            : JSON.stringify(search_result.json(), null, 2));
                    }
                }
                else if (args.xml && !args.json && !args.text && !args.yaml) {
                    console.log(search_result.xml(!args.nc));
                }
                else if (args.yaml && !args.xml && !args.text && !args.json) {
                    console.log(search_result.yaml(!args.nc));
                }
                else {
                    console.log(search_result.text(!args.nc, true));
                }
            }
            else {
                if (args.n && !args.r && !args.e) {
                    console.log(chalk_1.default.blue.bold("Name"), " : ", chalk_1.default.green(search_result.getName()));
                }
                else if (args.n && args.r && !args.e) {
                    console.log(search_result.getName());
                }
                else if (!args.n && !args.r && args.e) {
                    console.log(chalk_1.default.blue.bold("Email"), " : ", chalk_1.default.green(search_result.getEmailId()));
                }
                else if (!args.n && args.r && args.e) {
                    console.log(search_result.getEmailId());
                }
                else {
                    console.log(search_result.text(!args.nc, true));
                }
            }
        }
        catch (error) {
            if (error instanceof Error) {
                console.log(chalk_1.default.red(error.message));
            }
            else {
                console.log(chalk_1.default.red("An error occurred."));
            }
            process.exit(1);
        }
    }
    else if (args.bs && !args._.includes("login") && !args.i) {
        if (!fs_1.default.existsSync(authKeyFilePath)) {
            console.error(chalk_1.default.magenta.bold("Please login to your account."));
            process.exit(1);
        }
        try {
            const data = fs_1.default.readFileSync(authKeyFilePath, "utf8");
            const jsonAuthKey = JSON.parse(data);
            const countryCode = jsonAuthKey.phones?.[0]?.countryCode ||
                jsonAuthKey.parsedCountryCode ||
                "IN";
            const installationId = jsonAuthKey.installationId;
            const domain = jsonAuthKey.domain ?? undefined;
            const searchResult = await (0, search_js_1.bulkSearch)(String(args?.bs), countryCode, installationId, domain);
            if (args.r) {
                console.log(!args.nc
                    ? (0, json_colorizer_1.default)(JSON.stringify(searchResult), {
                        colors: {
                            STRING_KEY: "blue",
                            STRING_LITERAL: "green",
                            NUMBER_LITERAL: "magenta",
                        },
                    })
                    : JSON.stringify(searchResult));
            }
            else {
                console.log(!args.nc
                    ? (0, json_colorizer_1.default)(JSON.stringify(searchResult), {
                        pretty: true,
                        colors: {
                            STRING_KEY: "blue",
                            STRING_LITERAL: "green",
                            NUMBER_LITERAL: "magenta",
                        },
                    })
                    : JSON.stringify(searchResult, null, 2));
            }
        }
        catch (error) {
            if (error instanceof Error) {
                console.log(chalk_1.default.red(error.message));
            }
            else {
                console.log(chalk_1.default.red("An error occurred."));
            }
            process.exit(1);
        }
    }
    else if (args.i && !args.s) {
        if (!fs_1.default.existsSync(authKeyFilePath)) {
            console.error(chalk_1.default.magenta.bold("Please login to your account."));
            process.exit(1);
        }
        try {
            const data = fs_1.default.readFileSync(authKeyFilePath, "utf8");
            const jsonAuthKey = JSON.parse(data);
            // let countryCode = jsonAuthKey.phones[0].countryCode;
            const installationId = jsonAuthKey.installationId;
            if (args.r) {
                console.log(installationId);
            }
            else {
                args.nc
                    ? console.log("Your InstallationId : " + installationId)
                    : console.log(chalk_1.default.blue.bold("Your InstallationId") +
                        " : " +
                        chalk_1.default.green(installationId));
            }
        }
        catch (error) {
            if (error instanceof Error) {
                console.log(chalk_1.default.red(error.message));
            }
            else {
                console.log(chalk_1.default.red("An error occurred."));
            }
            process.exit(1);
        }
    }
    else {
        console.log(`Usage:
${chalk_1.default.green("truecallerjs")} login (Login to truecaller).
${chalk_1.default.green("truecallerjs")} login -i (Import InstallationId).
${chalk_1.default.green("truecallerjs")} -s [number] (command to search a number).

Options:
      --version           Show version number                          [boolean]
  -s, --search            To search caller name and related information of a num
                          ber
  -r, --raw               Print's raw output                           [boolean]
      --bulksearch, --bs  Make a bulk number search
  -n, --name              Print's user name of phone number            [boolean]
  -e, --email             Print's email assigned to the phonenumber    [boolean]
      --json              print's  output in json                      [boolean]
      --xml               print's  output in XML                       [boolean]
      --yaml              Print's  output in YAML                      [boolean]
      --text              Print's  output as plain text(TXT)           [boolean]
      --nc, --no_color    Print without color                          [boolean]
  -i, --installationid    Show InstallationId (use with login to import)
  -v, --verbose           Show additional information                    [count]
  -h, --help              Show help                                    [boolean]

  Repository => https://github.com/sumithemmadi/truecallerjs
  `);
    }
};
runCLI();
