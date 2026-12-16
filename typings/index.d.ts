declare namespace truecallerjs {
  /**
   * Response object returned by the login function.
   */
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
   * Logs in to Truecaller.
   *
   * @param phoneNumber - Phone number in international format.
   * @returns A Promise that resolves to the login response containing the requestId used for OTP verification.
   */
  function login(
    phoneNumber: string,
    options?: LoginOptions,
  ): Promise<LoginResponse>;

  /**
   * Verifies a mobile number with OTP.
   *
   * @param phoneNumber - Phone number in international format.
   * @param jsonData - JSON response of the login function.
   * @param otp - 6-digit OTP.
   * @returns A Promise that resolves to a JSON object containing the installationId.
   */
  function verifyOtp(
    phoneNumber: string,
    jsonData: LoginResponse,
    otp: string,
  ): Promise<LoginResponse>;

  /**
   * Address details.
   */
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

  /**
   * Internet address details.
   */
  interface InternetAddress {
    id?: string;
    service?: string;
    caption?: string;
    type?: string;
  }

  /**
   * Phone entry returned by a search.
   */
  interface PhoneNumber {
    id?: string;
    type?: string;
    e164Format?: string;
    nationalFormat?: string;
    countryCode?: string;
    dialingCode?: string;
    numberType?: string;
    carrier?: string;
    telType?: string;
    spamScore?: string;
    spamType?: string;
  }

  /**
   * Country details.
   */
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

  /**
   * Data object containing information about a phone number.
   */
  interface Data {
    id?: string;
    name?: string;
    altName?: string;
    transliteratedName?: string;
    about?: string;
    image?: string;
    jobTitle?: string;
    companyName?: string;
    gender?: string;
    score?: number;
    access?: string;
    phones?: PhoneNumber[];
    addresses?: Address[];
    internetAddresses?: InternetAddress[];
    badges?: number[];
    tags?: string[];
    cacheTtl?: number;
    category?: number;
    manualCallerIdPrompt?: boolean;
    isFraud?: boolean;
    [key: string]: unknown;
  }

  /**
   * Search data object used for searching a phone number.
   */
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

  class TruecallerApiError extends Error {
    status?: number;
    retryAfter?: number;
    nextCallDuration?: number;
    body?: unknown;
  }

  /**
   * Response data object containing an array of Data objects.
   */
  interface BulkSearchData {
    data: Data[];
  }

  /**
   * Format class for formatting response data.
   */
  class Format {
    constructor(data: BulkSearchData);
    json(color?: boolean): BulkSearchData;
    xml(color?: boolean): string;
    yaml(color?: boolean): string;
    text(color?: boolean, space?: boolean): string;
    getName(): string;
    getAlternateName(): string;
    getAddresses(): Address[];
    getEmailId(): string;
    getCountryDetails(): CountryDetails;
  }

  /**
   * Searches for a phone number on Truecaller.
   *
   * @param searchData - Search data object containing the number, countryCode, and installationId.
   * @returns A Promise that resolves to a Format object containing details of the phone number.
   */
  function search(searchData: SearchData): Promise<Format>;

  /**
   * Performs bulk search for multiple phone numbers on Truecaller.
   *
   * @param phoneNumbers - Phone numbers separated by commas.
   * @param countryCode - Country code to use by default if any phone number is not in E.164 format (international format).
   * @param installationId - Installation credential received from verifyOtp.
   * @param domain - Optional domain variant (eu or noneu) for the search endpoint.
   * @returns A Promise that resolves to a BulkSearchData object containing phone number information in an array.
   */
  function bulkSearch(
    phoneNumbers: string,
    countryCode: string,
    installationId: string,
    domain?: string,
  ): Promise<BulkSearchData>;

  interface TemporaryTokenResponse {
    token?: string | null;
    ttl?: number | null;
  }

  interface CheckCredentialsOptions {
    reason?:
      | "received_unauthorized"
      | "restored_from_account_manager"
      | "restored_from_autobackup"
      | "restored_from_file";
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

  function getCrossDomainToken(
    installationId: string,
    domain?: string,
  ): Promise<TemporaryTokenResponse>;

  function checkCredentials(
    installationId: string,
    options?: CheckCredentialsOptions,
  ): Promise<CheckCredentialsResponse>;

  function exchangeCredentials(
    installationId: string,
    domain?: string,
  ): Promise<ExchangeCredentialsResponse>;
}

export = truecallerjs;
