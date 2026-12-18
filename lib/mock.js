// Things that are still mocked until real services are connected.
// Accounts are real now: see data/users.json and app/api/.
export { isValidEmail, isStrongPassword } from "./validate";

// No SMS service yet — every phone code is this one.
export const CORRECT_OTP = "123456";

// Photo upload is mocked. A file whose name contains "fail" fails the first
// time, so the "Crop Photo (Upload Failed)" state can be seen.
export const shouldFailUpload = (fileName) => /fail/i.test(fileName);
