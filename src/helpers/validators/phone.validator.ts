import { parsePhoneNumberFromString } from "libphonenumber-js";

export const validatePhoneNumber = (value: string, helpers: any) => {
    if (!value) return value; // allow null / empty

    // Strict international validation (no default country)
    const phoneNumber = parsePhoneNumberFromString(value);

    if (!phoneNumber || !phoneNumber.isValid()) {
        return helpers.error("phone.invalid");
    }

    // Always normalize to E.164
    return phoneNumber.format("E.164");
};
