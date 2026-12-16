# TruecallerJS

<!-- ![TruecallerJS logo](Screenshot_20230606-183149_Chrome.png) -->

[![NPM version](https://img.shields.io/npm/v/truecallerjs.svg)](https://www.npmjs.com/package/truecallerjs)
[![GIT Stars](https://img.shields.io/github/stars/sumithemmadi/truecallerjs)](https://github.com/sumithemmadi/truecallerjs/)
[![Download](https://img.shields.io/npm/dt/truecallerjs.svg)](https://github.com/sumithemmadi/truecallerjs)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/sumithemmadi)](https://github.com/sumithemmadi/truecallerjs)
[![LICENSE](https://img.shields.io/npm/l/truecallerjs.svg)](https://github.com/sumithemmadi/truecallerjs/blob/main/LICENSE)
[![Maintenance](https://img.shields.io/npms-io/maintenance-score/truecallerjs)](https://github.com/sumithemmadi/truecallerjs)
[![Issues](https://img.shields.io/github/issues/sumithemmadi/truecallerjs)](https://github.com/sumithemmadi/truecallerjs/issues)

TruecallerJS is a Node.js library and CLI for retrieving phone number details using the Truecaller API. It works in Node.js, JavaScript, and TypeScript projects.

## Features

- **Phone number lookup** — retrieve caller name, location, email, and related details.
- **Bulk search** — search multiple phone numbers in a single request.
- **Multiple output formats** — JSON, XML, YAML, and plain text.
- **CLI and library** — use it from the terminal or import it into your application.
- **TypeScript support** — includes type definitions.

## Table of Contents

- [Installation](#installation)
- [Command Line Usage](#command-line-usage)
  - [Login](#login)
  - [Search a phone number](#search-a-phone-number)
  - [Bulk search](#bulk-search)
  - [CLI options](#cli-options)
- [Using an Existing InstallationId](#using-an-existing-installationid)
  - [Getting the InstallationId from the Truecaller Android app](#getting-the-installationid-from-the-truecaller-android-app)
  - [Importing the InstallationId](#importing-the-installationid)
- [Library Usage](#library-usage)
  - [Search a phone number](#search-a-phone-number-1)
  - [Bulk search](#bulk-search-1)
  - [API](#api)
- [Limitations](#limitations)
- [Troubleshooting](#troubleshooting)
- [Disclaimer](#disclaimer)
- [Contributing](#contributing)
- [License](#license)
- [Sponsor and Support](#sponsor-and-support)
- [Acknowledgments](#acknowledgments)

## Installation

Install the package as a dependency:

```bash
npm install truecallerjs
```

Or install it globally to use the CLI:

```bash
npm install -g truecallerjs
```

> **Note**: If you are using an older version of `truecallerjs`:
>
> - Versions older than [1.1.2](https://github.com/sumithemmadi/truecallerjs/tree/truecallerjs-v1.1.2): refer to the [truecallerjs-v1.1.2 documentation](https://github.com/sumithemmadi/truecallerjs/tree/truecallerjs-v1.1.2).
> - Versions [1.1.3](https://github.com/sumithemmadi/truecallerjs/tree/truecallerjs-v1.1.5) to [1.1.5](https://github.com/sumithemmadi/truecallerjs/tree/truecallerjs-v1.1.5): refer to the [truecallerjs-v1.1.5 documentation](https://github.com/sumithemmadi/truecallerjs/tree/truecallerjs-v1.1.5).

## Command Line Usage

Run `truecallerjs` with one of the available commands. Run `truecallerjs --help` to see all options.

### Login

Log in to your Truecaller account using OTP:

```bash
truecallerjs login
```

You will be prompted for your phone number in international format, for example `+919912345678`, followed by the OTP sent to your device.

After a successful login, the installation ID is saved to `~/.config/truecallerjs/authkey.json`.

Display your saved installation ID:

```bash
truecallerjs -i
```

Use `-r` with `-i` to print only the raw installation ID:

```bash
truecallerjs -i -r
```

> **If you are unable to log in**: Recent Truecaller app versions require Play Integrity attestation for OTP login, so OTP login may fail from Node.js. In that case, use `truecallerjs login -i` to import an existing installation ID from the Truecaller Android app. See [Using an Existing InstallationId](#using-an-existing-installationid).

### Search a phone number

```bash
truecallerjs -s +9199123456789
```

Search and display details in a specific format:

```bash
truecallerjs -s +9199123456789 --json
truecallerjs -s +9199123456789 --xml
truecallerjs -s +9199123456789 --yaml
truecallerjs -s +9199123456789 --text
```

Print only the name or email:

```bash
truecallerjs -s +9199123456789 --name
truecallerjs -s +9199123456789 --email
```

> **Note**: If the country code is not specified for a phone number, the default country code is used.

### Bulk search

Search multiple phone numbers separated by commas:

```bash
truecallerjs --bulksearch <phone_number_1>,<phone_number_2>,<phone_number_3>
```

Example:

```bash
truecallerjs --bs 9912345678,+14051234567,+919987654321
```

The `--bs` alias can be used in place of `--bulksearch`.

> **Note**: Bulk search supports up to 30 phone numbers per request.

### CLI options

| Option | Alias | Description |
| --- | --- | --- |
| `--search <number>` | `-s` | Search for caller name and related information |
| `--bulksearch <numbers>` | `--bs` | Perform a bulk number search |
| `--raw` | `-r` | Print raw output |
| `--name` | `-n` | Print the name of the phone number owner |
| `--email` | `-e` | Print the email assigned to the phone number |
| `--json` | | Print output as JSON |
| `--xml` | | Print output as XML |
| `--yaml` | | Print output as YAML |
| `--text` | | Print output as plain text |
| `--nc` | `--no_color` | Print without colors |
| `--installationid` | `-i` | Show your saved InstallationId, or use with `login` to import one |
| `--verbose` | `-v` | Show additional information |
| `--help` | `-h` | Show help |
| `--version` | | Show version number |

## Using an Existing InstallationId

If you are unable to log in with OTP, you can import an existing installation ID from the Truecaller Android app.

### Getting the InstallationId from the Truecaller Android app

On an Android device with the Truecaller app installed, read the account backup file:

```bash
cat /data/data/com.truecaller/files/account.v2.bak
```

> **Root access required**: Accessing `/data/data/com.truecaller/files/account.v2.bak` requires **root access** on the Android device (or an equivalent method to read the app's private data directory).

Find the installation ID in the file contents. The installation ID starts with `@`. **Do not include the leading `@`** when you paste it — remove it before entering it in TruecallerJS.

For example, if the value in the file starts with `@`, paste only the part after `@`.

### Importing the InstallationId

Import and save the installation ID without going through OTP verification:

```bash
truecallerjs login -i
```

You will be prompted to enter your installation ID:

```text
Enter your InstallationId : <installation-id-without-@>
InstallationId saved successfully.
```

The value is saved to `~/.config/truecallerjs/authkey.json`. You can display it again with:

```bash
truecallerjs -i
```

## Library Usage

Import `truecallerjs` in your Node.js, JavaScript, or TypeScript project.

### Search a phone number

```ts
import truecallerjs, { SearchData, Format } from "truecallerjs";

async function performTruecallerSearch(): Promise<void> {
  const searchData: SearchData = {
    number: "9912345678",
    countryCode: "IN",
    installationId: "your-installation-id",
  };

  try {
    const response: Format = await truecallerjs.search(searchData);

    console.log(response.json());

    // Additional response methods:
    // console.log(response.xml());
    // console.log(response.yaml());
    // console.log(response.text());

    // Access specific fields:
    console.log(response.getName());
    console.log(response.getAlternateName());
    console.log(response.getAddresses());
    console.log(response.getEmailId());
    console.log(response.getCountryDetails());
  } catch (error) {
    console.error("Error occurred:", error);
  }
}

performTruecallerSearch();
```

> **Note**: Obtain your installation ID by logging in with `truecallerjs login`, importing one with `truecallerjs login -i`, and displaying it with `truecallerjs -i`.

### Bulk search

```ts
import truecallerjs, { BulkSearchData } from "truecallerjs";

async function performBulkTruecallerSearch(): Promise<void> {
  const countryCode = "IN";
  const installationId = "your-installation-id";
  const phoneNumbers = "+9912345678,+14051234567,+919987654321";

  try {
    const response: BulkSearchData = await truecallerjs.bulkSearch(
      phoneNumbers,
      countryCode,
      installationId,
    );
    console.log(response);
  } catch (error) {
    console.error("Error occurred:", error);
  }
}

performBulkTruecallerSearch();
```

`phoneNumbers` must contain comma-separated phone numbers. `countryCode` is used as the default for numbers that are not in E.164/international format.

### API

| Function | Description |
| --- | --- |
| `search(searchData)` | Search a phone number using `number`, `countryCode`, and `installationId` |
| `bulkSearch(phoneNumbers, countryCode, installationId, domain?)` | Search multiple comma-separated phone numbers |
| `login(phoneNumber, options?)` | Start the login flow for a phone number |
| `verifyOtp(phoneNumber, jsonData, otp)` | Verify the OTP for a login request |
| `getCrossDomainToken(installationId, domain?)` | Get a temporary cross-domain token |
| `checkCredentials(installationId, options?)` | Check credentials and account status |
| `exchangeCredentials(installationId, domain?)` | Exchange credentials for a domain |

For more details and additional functionality, refer to the [documentation](https://github.com/sumithemmadi/truecallerjs/tree/main/docs).

## Limitations

When using `--bulksearch`:

1. **Maximum number of phone numbers**: Search 30 or fewer phone numbers in a single request. For larger lists, split the input into multiple requests.
2. **Formatting**: Phone numbers must be correctly formatted and separated by commas only, without extra characters or spaces.

## Troubleshooting

- **Unable to log in / OTP not received**: Recent Truecaller app versions require Play Integrity attestation for OTP login. Use `truecallerjs login -i` to import an existing installation ID instead. See [Using an Existing InstallationId](#using-an-existing-installationid).
- **Installation ID starts with `@`**: The installation ID found in the Truecaller app data starts with `@`. Do not paste the `@` — enter the installation ID without it.
- **`Please login to your account`**: Log in with `truecallerjs login`, or import an existing installation ID with `truecallerjs login -i`.
- **Rate limit errors (HTTP 429)**: Wait before retrying. Bulk search is limited to 30 numbers per request.

## Disclaimer

The `truecallerjs` tool is not an official Truecaller product. It is a custom script developed by [Sumith Emmadi](https://github.com/sumithemmadi), and its functionality depends on the Truecaller service. Please use this tool responsibly and in compliance with the Truecaller terms of service.

For questions or support, contact [Sumith Emmadi](https://github.com/sumithemmadi) at <sumithemmadi244@gmail.com>.

## Contributing

Contributions to `truecallerjs` are welcome and encouraged.

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/sumithemmadi/truecallerjs.git
   ```
2. Create a new branch for your contribution.
3. Add your changes in the appropriate folder or create a new file.
4. Commit your changes and push them to your fork.
5. Open a pull request explaining the nature of your contribution.

All contributions should align with the spirit of the repository and be suitable for all audiences. Offensive or inappropriate content will not be accepted.

## License

TruecallerJS is open source and licensed under the MIT License. See the [LICENSE](LICENSE) file for more information.

## Sponsor and Support

If you find this project helpful or inspiring, consider supporting its development:

[:heart: Sponsor me on GitHub](https://github.com/sponsors/sumithemmadi?o=sd&sc=t)

<a href="https://ko-fi.com/W7W4OZNLF" target="_blank"><img height="40" style="border:0px;height:40px;" src="https://storage.ko-fi.com/cdn/kofi3.png?v=3" border="0" alt="Buy Me a Coffee at ko-fi.com" /></a>

<a href="https://www.buymeacoffee.com/sumithemmadi"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" height="40" width="180" alt="sumithemmadi" /></a>

### Sponsors

[![Sponsors](https://sumithemmadi.github.io/sponsors.svg)](https://github.com/sponsors/sumithemmadi/)

## Acknowledgments

Thank you for using TruecallerJS.

Repository: [https://github.com/sumithemmadi/truecallerjs.git](https://github.com/sumithemmadi/truecallerjs.git)
