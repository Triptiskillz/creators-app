// Shared by the browser and the API routes, so both check the same rules.
export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());

// 8+ chars with letters, numbers and symbols
export const isStrongPassword = (v) =>
  typeof v === "string" && v.length >= 8 && v.length <= 128 &&
  /[a-zA-Z]/.test(v) && /\d/.test(v) && /[^a-zA-Z0-9]/.test(v);

const NAME_RE = /^[\p{L}][\p{L}\s'.-]*$/u;
export function nameError(raw, label) {
  const v = String(raw || "").trim();
  if (!v) return `${label} is required.`;
  if (v.length < 2) return `${label} must be at least 2 characters.`;
  if (v.length > 30) return `${label} can be at most 30 characters.`;
  if (!NAME_RE.test(v)) return `${label} can only use letters, spaces, ' and -`;
  return undefined;
}

export function usernameError(v) {
  if (!v) return "Please choose a username.";
  if (v.length < 3) return "Username must be at least 3 characters.";
  if (v.length > 20) return "Username can be at most 20 characters.";
  if (!/^[a-z][a-z0-9._]*$/.test(v)) return /^[a-z]/.test(v) ? "Username can only use a–z, 0–9, . and _" : "Username must start with a letter.";
  if (/[._]$/.test(v)) return "Username can't end with . or _";
  if (/[._]{2}/.test(v)) return "Username can't have . or _ twice in a row.";
  return undefined;
}
