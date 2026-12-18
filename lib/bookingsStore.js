// Server-only: each user's bookings live in data/bookings.json, keyed by user id.
import { jsonFile } from "./jsonFile";
import { DAYS, DEFAULT_ENABLED, DEFAULT_HOURS, DEFAULT_RULES, RULE_OPTIONS, TIMEZONES } from "./bookings";

const db = jsonFile("bookings.json", {});

// A creator who hasn't set up bookings yet: suggested hours, nothing booked.
const fresh = () => ({
  setUp: false,
  availability: {
    hours: structuredClone(DEFAULT_HOURS), enabled: { ...DEFAULT_ENABLED }, unavailable: [],
    rules: { ...DEFAULT_RULES }, timezone: TIMEZONES[0],
    prices: { video: 1500, voice: 800, videoOn: true, voiceOn: true },
  },
  stats: [
    { label: "Total live streams", value: "0", delta: "+0" },
    { label: "Total video calls", value: "0", delta: "+0" },
    { label: "Total audio calls", value: "0", delta: "+0" },
    { label: "Total bookings", value: "0", delta: "+0" },
  ],
  summary: { brandRequests: 0, earned: 0, earnedDelta: "No calls yet", month: new Date().toLocaleString("en-US", { month: "short" }) },
  requests: [], upcoming: [], bookedCalls: [], declined: [],
});

export async function getBookings(userId) {
  const all = await db.read();
  return all[userId] || fresh();
}

// Run fn on this user's bookings (created if missing) and save.
function updateUser(userId, fn) {
  return db.update((all) => {
    all[userId] ||= fresh();
    return fn(all[userId]);
  });
}

// ---- Availability ----
const isMin = (n) => Number.isInteger(n) && n >= 0 && n <= 1440;
const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s));

// Returns an error message, or null when the availability is valid.
export function availabilityError(a) {
  if (!a || typeof a !== "object") return "Missing availability.";
  for (const d of DAYS) {
    const slots = a.hours?.[d];
    if (!Array.isArray(slots) || slots.length > 6) return `Hours for ${d} are invalid.`;
    const sorted = [...slots].sort((x, y) => x[0] - y[0]);
    for (let i = 0; i < sorted.length; i++) {
      const [s, e] = sorted[i] || [];
      if (!isMin(s) || !isMin(e) || s >= e) return `${d} has a time range that ends before it starts.`;
      if (i && s < sorted[i - 1][1]) return `${d} has time ranges that overlap.`;
    }
    if (typeof a.enabled?.[d] !== "boolean") return `${d} on/off is invalid.`;
  }
  if (!Array.isArray(a.unavailable) || a.unavailable.length > 50) return "Unavailable days are invalid.";
  for (const u of a.unavailable) {
    if (!u || typeof u.id !== "string" || !isDay(u.start) || !isDay(u.end) || u.start > u.end) return "An unavailable day range is invalid.";
    if (u.note != null && (typeof u.note !== "string" || u.note.length > 100)) return "Unavailable day notes can be at most 100 characters.";
  }
  for (const k of Object.keys(RULE_OPTIONS)) if (!RULE_OPTIONS[k].includes(a.rules?.[k])) return "A booking rule is invalid.";
  if (!TIMEZONES.includes(a.timezone)) return "Time zone is invalid.";
  const p = a.prices || {};
  for (const k of ["video", "voice"]) {
    if (!Number.isFinite(p[k]) || p[k] < 0 || p[k] > 100000) return `${k === "video" ? "Video" : "Voice"} call price must be between ₹0 and ₹1,00,000.`;
    if (typeof p[`${k}On`] !== "boolean") return "Price settings are invalid.";
  }
  return null;
}

export function saveAvailability(userId, a) {
  const clean = {
    hours: Object.fromEntries(DAYS.map((d) => [d, a.hours[d].map(([s, e]) => [s, e]).sort((x, y) => x[0] - y[0])])),
    enabled: Object.fromEntries(DAYS.map((d) => [d, a.enabled[d]])),
    unavailable: a.unavailable.map(({ id, start, end, note }) => ({ id, start, end, note: note || "" })),
    rules: { breakBetween: a.rules.breakBetween, notice: a.rules.notice, bookAhead: a.rules.bookAhead },
    timezone: a.timezone,
    prices: { video: a.prices.video, voice: a.prices.voice, videoOn: a.prices.videoOn, voiceOn: a.prices.voiceOn },
  };
  return updateUser(userId, (b) => {
    b.availability = clean;
    b.setUp = true; // the first save finishes setup, so "Bookings" opens the calls dashboard from now on
    return { bookings: b };
  });
}

// ---- Requests ----
export function acceptRequest(userId, id) {
  return updateUser(userId, (b) => {
    const r = b.requests.find((x) => x.id === id);
    if (!r) return { error: "notfound" };
    b.requests = b.requests.filter((x) => x.id !== id);
    const { respondIn, conflict, createdAt, ...call } = r; // the call keeps the fan's details for "Details"
    b.upcoming.push({ ...call, from: r });
    // Other requests for the same time can't have it any more
    b.requests.forEach((x) => { if (r.startsAt && x.startsAt === r.startsAt) x.conflict = "Another request for this time was accepted"; });
    return { bookings: b, request: r };
  });
}

export function declineRequest(userId, id, reason) {
  return updateUser(userId, (b) => {
    const r = b.requests.find((x) => x.id === id);
    if (!r) return { error: "notfound" };
    const index = b.requests.indexOf(r);
    b.requests.splice(index, 1);
    b.declined.push({ ...r, declinedAt: new Date().toISOString(), reason, index });
    return { bookings: b, request: r };
  });
}

// Undo a decline: put the request back where it was.
export function undoDecline(userId, id) {
  return updateUser(userId, (b) => {
    const r = b.declined.find((x) => x.id === id);
    if (!r) return { error: "notfound" };
    b.declined = b.declined.filter((x) => x.id !== id);
    const { declinedAt, reason, index, ...request } = r;
    b.requests.splice(Math.min(index ?? b.requests.length, b.requests.length), 0, request);
    return { bookings: b };
  });
}

// ---- Upcoming calls ----
export function cancelUpcoming(userId, id) {
  return updateUser(userId, (b) => {
    if (id === "all") {
      const n = b.upcoming.length;
      b.upcoming = [];
      return { bookings: b, count: n };
    }
    const c = b.upcoming.find((x) => x.id === id);
    if (!c) return { error: "notfound" };
    b.upcoming = b.upcoming.filter((x) => x.id !== id);
    return { bookings: b, call: c };
  });
}

// ---- Public booking page ----
// A fan's request lands in the creator's "Needs your response" list.
export function addRequest(userId, request, isStillFree) {
  return updateUser(userId, (b) => {
    if (!b.setUp) return { error: "notsetup" };
    if (!isStillFree(b)) return { error: "taken" };
    // Someone else asked for the same time → both cards show the conflict note (C1)
    const same = b.requests.filter((r) => r.startsAt === request.startsAt);
    const note = (n) => `${n} other request${n > 1 ? "s" : ""} for this time · the first one you accept gets the slot`;
    same.forEach((r) => { r.conflict = note(same.length); });
    if (same.length) request.conflict = note(same.length);
    // Returning fan?
    const before = b.upcoming.filter((c) => c.email && c.email === request.email).length +
      b.declined.filter((c) => c.email === request.email).length;
    request.note = before ? `Booked ${before} call${before > 1 ? "s" : ""} before` : "First-time booking";
    b.requests.push(request);
    return { request };
  });
}
