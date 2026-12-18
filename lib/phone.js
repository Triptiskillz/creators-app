// Indian mobile numbers: +91 followed by 10 digits starting with 6, 7, 8 or 9.

// Keep only what a phone number can contain while typing.
export const cleanPhoneInput = (v) => v.replace(/[^\d+\s-]/g, "").replace(/(?!^)\+/g, "").slice(0, 17);

// Returns { ok: true, number: "+91 98765 43210" } or { ok: false, error }.
export function checkPhone(raw) {
  const v = raw.trim();
  let digits = v.replace(/\D/g, "");

  if (v.startsWith("+")) {
    if (!digits.startsWith("91")) return { ok: false, error: "Only Indian (+91) mobile numbers are supported." };
    digits = digits.slice(2);
  } else if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (digits.length < 10) return { ok: false, error: "Mobile number is too short — enter all 10 digits." };
  if (digits.length > 10) return { ok: false, error: "Mobile number is too long — enter 10 digits after +91." };
  if (!/^[6-9]/.test(digits)) return { ok: false, error: "Indian mobile numbers start with 6, 7, 8 or 9." };
  if (/^(\d)\1{9}$/.test(digits)) return { ok: false, error: "Please enter a real mobile number." };

  return { ok: true, number: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` };
}
