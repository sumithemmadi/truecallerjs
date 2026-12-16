"use strict";
// MIT License
Object.defineProperty(exports, "__esModule", { value: true });
exports.decodeSearchResponse = void 0;
const GENDERS = {
    0: "UNKNOWN",
    1: "MALE",
    2: "FEMALE",
    3: "PREFER_NOT_TO_SAY",
};
const ACCESS_LEVELS = {
    0: "UNKNOWN",
    1: "PUBLIC",
    2: "NETWORK",
    3: "PRIVATE",
};
const INTERNET_SERVICES = {
    0: "unknown",
    1: "email",
    2: "facebook",
    3: "twitter",
    4: "link",
    5: "instagram",
    6: "linkedin",
};
const NUMBER_TYPES = {
    0: "UNSET",
    1: "FIXED_LINE",
    2: "MOBILE",
    3: "FIXED_LINE_OR_MOBILE",
    4: "TOLL_FREE",
    5: "PREMIUM_RATE",
    6: "SHARED_COST",
    7: "VOIP",
    8: "PERSONAL_NUMBER",
    9: "PAGER",
    10: "UAN",
    11: "VOICEMAIL",
    12: "SPECIAL_NUMBER",
    13: "FREE_PHONE",
    14: "SATELLITE",
    15: "FAX",
    16: "UNKNOWN",
};
class ProtoReader {
    bytes;
    view;
    pos = 0;
    constructor(bytes) {
        this.bytes = bytes;
        this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    }
    get done() {
        return this.pos >= this.bytes.length;
    }
    readVarint() {
        let result = 0n;
        let shift = 0n;
        for (;;) {
            if (this.pos >= this.bytes.length) {
                throw new Error("Unexpected end of protobuf message");
            }
            const byte = this.bytes[this.pos];
            this.pos += 1;
            result |= BigInt(byte & 0x7f) << shift;
            if ((byte & 0x80) === 0) {
                return result;
            }
            shift += 7n;
            if (shift > 70n) {
                throw new Error("Malformed protobuf varint");
            }
        }
    }
    readTag() {
        const tag = this.readVarint();
        return {
            field: Number(tag >> 3n),
            wire: Number(tag & 7n),
        };
    }
    readBytes() {
        const length = Number(this.readVarint());
        if (length < 0 || this.pos + length > this.bytes.length) {
            throw new Error("Malformed protobuf length");
        }
        const result = this.bytes.subarray(this.pos, this.pos + length);
        this.pos += length;
        return result;
    }
    readString() {
        return new TextDecoder().decode(this.readBytes());
    }
    readFloat() {
        if (this.pos + 4 > this.bytes.length) {
            throw new Error("Unexpected end of protobuf message");
        }
        const value = this.view.getFloat32(this.pos, true);
        this.pos += 4;
        return value;
    }
    readDouble() {
        if (this.pos + 8 > this.bytes.length) {
            throw new Error("Unexpected end of protobuf message");
        }
        const value = this.view.getFloat64(this.pos, true);
        this.pos += 8;
        return value;
    }
    readInt32() {
        return Number(BigInt.asIntN(32, this.readVarint()));
    }
    readBool() {
        return this.readVarint() !== 0n;
    }
    skip(wire) {
        switch (wire) {
            case 0:
                this.readVarint();
                break;
            case 1:
                this.pos += 8;
                break;
            case 2: {
                const length = Number(this.readVarint());
                this.pos += length;
                break;
            }
            case 3:
                while (!this.done) {
                    const tag = this.readTag();
                    if (tag.wire === 4) {
                        return;
                    }
                    this.skip(tag.wire);
                }
                break;
            case 4:
                break;
            case 5:
                this.pos += 4;
                break;
            default:
                throw new Error(`Unsupported protobuf wire type: ${wire}`);
        }
        if (this.pos > this.bytes.length) {
            throw new Error("Unexpected end of protobuf message");
        }
    }
}
function toBytes(data) {
    if (data instanceof Uint8Array) {
        return data;
    }
    if (data instanceof ArrayBuffer) {
        return new Uint8Array(data);
    }
    if (ArrayBuffer.isView(data)) {
        return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    }
    if (typeof data === "string") {
        return new TextEncoder().encode(data);
    }
    throw new Error("Unsupported protobuf response body");
}
function readSpamId(bytes) {
    const reader = new ProtoReader(bytes);
    const result = {};
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            result.id = reader.readString();
        }
        else if (field === 2 && wire === 0) {
            result.spamScore = String(reader.readInt32());
        }
        else if (field === 3 && wire === 0) {
            result.spamType = reader.readInt32();
        }
        else if (field === 4 && wire === 2) {
            result.countryCode = reader.readString();
        }
        else {
            reader.skip(wire);
        }
    }
    return result;
}
function readOpenPhone(bytes) {
    const reader = new ProtoReader(bytes);
    const result = { type: "openPhone" };
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            const id = readSpamId(reader.readBytes());
            result.id = id.id;
            result.countryCode = id.countryCode;
            result.spamScore = id.spamScore;
            result.spamType =
                id.spamType !== undefined ? String(id.spamType) : undefined;
        }
        else if (field === 2 && wire === 2) {
            result.carrier = reader.readString();
        }
        else if (field === 3 && wire === 2) {
            result.telType = reader.readString();
        }
        else if (field === 4 && wire === 2) {
            result.e164Format = reader.readString();
        }
        else if (field === 5 && wire === 2) {
            result.nationalFormat = reader.readString();
        }
        else if (field === 6 && wire === 0) {
            result.dialingCode = String(reader.readInt32());
        }
        else if (field === 7 && wire === 0) {
            const numberType = reader.readInt32();
            result.numberType = NUMBER_TYPES[numberType] ?? String(numberType);
        }
        else {
            reader.skip(wire);
        }
    }
    return result;
}
function readReadOnlyPhone(bytes, type) {
    const reader = new ProtoReader(bytes);
    const result = { type };
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            const id = readSpamId(reader.readBytes());
            result.id = id.id;
            result.countryCode = id.countryCode;
            result.spamScore = id.spamScore;
            result.spamType =
                id.spamType !== undefined ? String(id.spamType) : undefined;
        }
        else {
            reader.skip(wire);
        }
    }
    return result;
}
function readPhone(bytes) {
    const reader = new ProtoReader(bytes);
    let phone = null;
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            phone = readOpenPhone(reader.readBytes());
        }
        else if (field === 2 && wire === 2) {
            phone = readReadOnlyPhone(reader.readBytes(), "senderId");
        }
        else if (field === 3 && wire === 2) {
            phone = readReadOnlyPhone(reader.readBytes(), "encryptedPhone");
        }
        else {
            reader.skip(wire);
        }
    }
    return phone;
}
function readAddress(bytes) {
    const reader = new ProtoReader(bytes);
    const result = { type: "address" };
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            result.type = reader.readString() || "address";
        }
        else if (field === 2 && wire === 2) {
            result.street = reader.readString();
        }
        else if (field === 3 && wire === 2) {
            result.zipCode = reader.readString();
        }
        else if (field === 4 && wire === 2) {
            result.area = reader.readString();
        }
        else if (field === 5 && wire === 2) {
            result.city = reader.readString();
        }
        else if (field === 6 && wire === 2) {
            result.countryCode = reader.readString();
        }
        else if (field === 7 && wire === 1) {
            result.latitude = reader.readDouble();
        }
        else if (field === 8 && wire === 1) {
            result.longitude = reader.readDouble();
        }
        else if (field === 9 && wire === 2) {
            result.timeZone = reader.readString();
        }
        else {
            reader.skip(wire);
        }
    }
    return result;
}
function readInternetAddress(bytes) {
    const reader = new ProtoReader(bytes);
    const result = { type: "internetAddress" };
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            result.id = reader.readString();
        }
        else if (field === 2 && wire === 0) {
            result.service = INTERNET_SERVICES[reader.readInt32()] ?? "unknown";
        }
        else if (field === 3 && wire === 2) {
            result.caption = reader.readString();
        }
        else {
            reader.skip(wire);
        }
    }
    return result;
}
function readContact(bytes) {
    const reader = new ProtoReader(bytes);
    const contact = {
        phones: [],
        addresses: [],
        internetAddresses: [],
        badges: [],
        tags: [],
    };
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        switch (field) {
            case 1:
                if (wire === 2)
                    contact.id = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 2:
                if (wire === 2)
                    contact.name = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 3:
                if (wire === 2)
                    contact.transliteratedName = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 4:
                if (wire === 2)
                    contact.altName = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 5:
                if (wire === 2)
                    contact.imId = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 6:
                if (wire === 0)
                    contact.gender = GENDERS[reader.readInt32()] ?? "UNKNOWN";
                else
                    reader.skip(wire);
                break;
            case 7:
                if (wire === 2)
                    contact.about = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 8:
                if (wire === 2)
                    contact.image = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 9:
                if (wire === 2)
                    contact.jobTitle = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 10:
                if (wire === 5)
                    contact.score = reader.readFloat();
                else
                    reader.skip(wire);
                break;
            case 11:
                if (wire === 0) {
                    contact.access = ACCESS_LEVELS[reader.readInt32()] ?? "UNKNOWN";
                }
                else {
                    reader.skip(wire);
                }
                break;
            case 12:
                if (wire === 2)
                    contact.companyName = reader.readString();
                else
                    reader.skip(wire);
                break;
            case 13:
                if (wire === 2) {
                    const phone = readPhone(reader.readBytes());
                    if (phone)
                        contact.phones?.push(phone);
                }
                else {
                    reader.skip(wire);
                }
                break;
            case 14:
                if (wire === 2)
                    contact.addresses?.push(readAddress(reader.readBytes()));
                else
                    reader.skip(wire);
                break;
            case 15:
                if (wire === 2) {
                    contact.internetAddresses?.push(readInternetAddress(reader.readBytes()));
                }
                else {
                    reader.skip(wire);
                }
                break;
            case 16:
                if (wire === 2) {
                    const packed = new ProtoReader(reader.readBytes());
                    while (!packed.done) {
                        contact.badges?.push(Number(packed.readVarint()));
                    }
                }
                else if (wire === 0) {
                    contact.badges?.push(Number(reader.readVarint()));
                }
                else {
                    reader.skip(wire);
                }
                break;
            case 17:
                if (wire === 2)
                    contact.tags?.push(reader.readString());
                else
                    reader.skip(wire);
                break;
            case 20:
                if (wire === 0)
                    contact.cacheTtl = Number(reader.readVarint());
                else
                    reader.skip(wire);
                break;
            case 26:
                if (wire === 0)
                    contact.manualCallerIdPrompt = reader.readBool();
                else
                    reader.skip(wire);
                break;
            case 28:
                if (wire === 0)
                    contact.category = reader.readInt32();
                else
                    reader.skip(wire);
                break;
            case 29:
                if (wire === 0)
                    contact.isFraud = reader.readBool();
                else
                    reader.skip(wire);
                break;
            default:
                reader.skip(wire);
                break;
        }
    }
    return contact;
}
function readSingleResult(bytes) {
    const reader = new ProtoReader(bytes);
    const contacts = [];
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            contacts.push(readContact(reader.readBytes()));
        }
        else {
            reader.skip(wire);
        }
    }
    return contacts;
}
function readBulkResult(bytes) {
    const reader = new ProtoReader(bytes);
    const contacts = [];
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            const entryReader = new ProtoReader(reader.readBytes());
            let key;
            let contact;
            while (!entryReader.done) {
                const entryTag = entryReader.readTag();
                if (entryTag.field === 1 && entryTag.wire === 2) {
                    key = entryReader.readString();
                }
                else if (entryTag.field === 2 && entryTag.wire === 2) {
                    contact = readContact(entryReader.readBytes());
                }
                else {
                    entryReader.skip(entryTag.wire);
                }
            }
            if (contact) {
                if (key !== undefined) {
                    contact.key = key;
                }
                contacts.push(contact);
            }
        }
        else {
            reader.skip(wire);
        }
    }
    return contacts;
}
/**
 * Decodes a protobuf e930 search response (single or bulk) into contacts.
 */
function decodeSearchResponse(data) {
    const reader = new ProtoReader(toBytes(data));
    const contacts = [];
    while (!reader.done) {
        const { field, wire } = reader.readTag();
        if (field === 1 && wire === 2) {
            contacts.push(...readSingleResult(reader.readBytes()));
        }
        else if (field === 2 && wire === 2) {
            contacts.push(...readBulkResult(reader.readBytes()));
        }
        else {
            reader.skip(wire);
        }
    }
    return contacts;
}
exports.decodeSearchResponse = decodeSearchResponse;
