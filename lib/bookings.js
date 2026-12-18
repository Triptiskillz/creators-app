// Shared constants and helpers for the Bookings screens.
// Each creator's own bookings (requests, calls, availability) live in data/bookings.json.

export const DECLINE_REASONS = ["I'm not available then", "Not something I offer", "Fully booked this week", "Other"];

export const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

// ---- Availability ----
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Times are minutes from midnight.
const h = (hh, mm = 0) => hh * 60 + mm;
// Suggested hours for a creator who hasn't set up bookings yet
export const DEFAULT_HOURS = {
  Monday: [[h(10), h(13)], [h(15), h(18)]],
  Tuesday: [[h(10), h(13)], [h(14), h(18)]],
  Wednesday: [[h(10), h(18)]],
  Thursday: [[h(11), h(13)], [h(14), h(18)]],
  Friday: [[h(10), h(16)]],
  Saturday: [[h(11), h(14)]],
  Sunday: [],
};
export const DEFAULT_ENABLED = { Monday: true, Tuesday: true, Wednesday: true, Thursday: true, Friday: true, Saturday: true, Sunday: false };

export const DEFAULT_RULES = { breakBetween: "15 min", notice: "24 hours", bookAhead: "30 days ahead" };
export const RULE_OPTIONS = {
  breakBetween: ["No break", "5 min", "10 min", "15 min", "30 min"],
  notice: ["2 hours", "12 hours", "24 hours", "48 hours"],
  bookAhead: ["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"],
};

export const TIMEZONES = ["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Europe/London (GMT)", "America/New_York (EST)"];

// "10:00 AM" style label. When `short` and both ends share AM/PM, the first drops it ("3:00 – 6:00 PM").
export function fmt(min) {
  const hh = Math.floor(min / 60) % 24, mm = min % 60;
  const ap = hh < 12 ? "AM" : "PM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${ap}`;
}
export function fmtRange([a, b]) {
  const sa = fmt(a), sb = fmt(b);
  const sameHalf = (a < 720) === (b < 720);
  return sameHalf ? `${sa.slice(0, -3)} – ${sb}` : `${sa} – ${sb}`;
}

// Every 30 minutes through the day
export const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => i * 30);
