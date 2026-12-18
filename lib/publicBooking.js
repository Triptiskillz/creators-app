// Server-only: what a fan sees on a creator's public booking page (/c/username),
// worked out from the creator's saved availability in data/bookings.json.
import { DAYS, fmt } from "./bookings";

// Video and voice calls have fixed lengths (same as the Pricing tab)
export const OFFERS = [
  { type: "Video", duration: 30, priceKey: "video" },
  { type: "Voice", duration: 15, priceKey: "voice" },
];

const STEP = 30; // a start time every 30 minutes
const MAX_DAYS = 60;

export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const weekday = (d) => DAYS[(d.getDay() + 6) % 7]; // DAYS starts on Monday
const num = (s) => parseInt(s, 10) || 0;

// "No break" → 0, "15 min" → 15, "24 hours" → 24, "30 days ahead" → 30
const ruleMinutes = (s) => (s === "No break" ? 0 : num(s));

export function offersFor(availability) {
  const p = availability.prices;
  return OFFERS.filter((o) => p[`${o.priceKey}On`]).map(({ type, duration, priceKey }) => ({ type, duration, price: p[priceKey] }));
}

// Calls that already hold a time: accepted calls and requests waiting for an answer
function busyRanges(bookings) {
  return [...bookings.upcoming, ...bookings.requests]
    .filter((c) => c.startsAt)
    .map((c) => {
      const s = new Date(c.startsAt).getTime();
      return [s, s + c.duration * 60000];
    });
}

// Every day from today up to "Book up to", each with the start times free for this call length.
export function openDays(bookings, duration, now = new Date()) {
  const a = bookings.availability;
  const notice = ruleMinutes(a.rules.notice) * 60 * 60000;        // hours → ms
  const gap = ruleMinutes(a.rules.breakBetween) * 60000;          // min → ms
  const ahead = Math.min(ruleMinutes(a.rules.bookAhead), MAX_DAYS);
  const off = a.unavailable.map((u) => [u.start, u.end]);
  const accepted = busyRanges({ upcoming: bookings.upcoming, requests: [] });
  const earliest = now.getTime() + notice;

  const days = [];
  for (let i = 0; i <= ahead; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const key = dayKey(d);
    const name = weekday(d);
    const isOff = !a.enabled[name] || off.some(([s, e]) => key >= s && key <= e);
    const slots = [];
    if (!isOff) {
      for (const [from, to] of a.hours[name]) {
        for (let m = Math.ceil(from / STEP) * STEP; m + duration <= to; m += STEP) {
          const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m).getTime();
          const end = start + duration * 60000;
          if (start < earliest) continue;
          // keep the break between calls around accepted calls
          if (accepted.some(([s, e]) => start < e + gap && end + gap > s)) continue;
          slots.push({ minute: m, label: fmt(m) });
        }
      }
    }
    days.push({ key, label: d.toLocaleDateString("en-US", { weekday: "short" }), num: d.getDate(), month: d.toLocaleDateString("en-US", { month: "short" }), slots });
  }
  return days;
}
