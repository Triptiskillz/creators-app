// Fill one account with demo bookings so every Bookings screen has something to show.
// Times are counted from *now*, so run it again whenever the demo gets stale:
//
//   npm run seed:demo -- you@email.com
//
// What it adds (the cases in Bookings.png):
//   Today       a call that started 2 min ago (Live · Join now), one in 8 min (Join),
//               one in about 2h 15m (Opens at …)
//   Upcoming    three calls on later days (Details · ⋯ menu · Cancel all)
//   Requests    two fans asking for the same time (conflict note), a returning fan,
//               a brand, and one about to expire
//   Side cards  stats, earnings, and the AI agent card (2 brands)
// The account's saved hours and prices are kept; the requests and calls are replaced.
import { promises as fs } from "fs";
import path from "path";

const email = (process.argv[2] || "").trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run seed:demo -- you@email.com");
  process.exit(1);
}

const dataDir = path.join(process.cwd(), "data");
// data/*.json if it exists, otherwise the sample in data/seed/
const readData = async (name, fallback) => {
  for (const file of [path.join(dataDir, name), path.join(dataDir, "seed", name)]) {
    try { return JSON.parse(await fs.readFile(file, "utf8")); } catch (e) { if (e.code !== "ENOENT") throw e; }
  }
  return fallback;
};
const users = await readData("users.json", []);
const user = (Array.isArray(users) ? users : users.users).find((u) => u.email?.toLowerCase() === email);
if (!user) {
  console.error(`No account for ${email} in data/users.json`);
  process.exit(1);
}

const bookingsFile = path.join(dataDir, "bookings.json");
const all = await readData("bookings.json", {});

const MIN = 60000, H = 60 * MIN;
const now = new Date();
now.setSeconds(0, 0);

const clock = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const range = (a, b) => {
  const A = clock(a), B = clock(b);
  return A.slice(-2) === B.slice(-2) ? `${A.slice(0, -3)} – ${B}` : `${A} – ${B}`;
};
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const availability = all[user.id]?.availability ?? {
  hours: { Monday: [[600, 1080]], Tuesday: [[600, 1080]], Wednesday: [[600, 1080]], Thursday: [[600, 1080]], Friday: [[600, 960]], Saturday: [[660, 840]], Sunday: [] },
  enabled: { Monday: true, Tuesday: true, Wednesday: true, Thursday: true, Friday: true, Saturday: true, Sunday: false },
  unavailable: [],
  rules: { breakBetween: "15 min", notice: "12 hours", bookAhead: "30 days ahead" },
  timezone: "Asia/Kolkata (IST)",
  prices: { video: 1500, voice: 800, videoOn: true, voiceOn: true },
};

// A day the creator is open (skips switched-off weekdays and blocked days)
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const isOpen = (d) => availability.enabled[DAY_NAMES[d.getDay()]] &&
  !availability.unavailable.some((u) => dayKey(d) >= u.start && dayKey(d) <= u.end);
const used = new Set();
function onDay(days, hour, minute = 0) {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  while (!isOpen(d) || (used.has(dayKey(d)) && !used.has(`${dayKey(d)}@${days}`))) d.setDate(d.getDate() + 1);
  used.add(dayKey(d)); used.add(`${dayKey(d)}@${days}`);
  d.setHours(hour, minute, 0, 0);
  return d;
}

const OFFER = { Video: { duration: 30, price: 1500 }, Voice: { duration: 15, price: 800 } };
const base = (id, name, type, start) => {
  const { duration, price } = OFFER[type];
  return {
    id, name, first: name.split(" ")[0], type, duration, price,
    date: start.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
    day: { label: start.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(), num: start.getDate() },
    time: range(start, new Date(start.getTime() + duration * MIN)), start: clock(start), startsAt: start.toISOString(),
  };
};
const call = (id, name, email, handle, type, start, note, since, message) =>
  ({ ...base(id, name, type, start), email, handle, note, since, quote: message.split(/(?<=[.!?])\s/)[0], message });
const request = (createdHoursAgo, ...args) =>
  ({ ...call(...args), createdAt: new Date(now.getTime() - createdHoursAgo * H).toISOString() });

// ---- Today: live, soon, later ----
const today = [
  call("demo_kiara", "Kiara Desai", "kiara.d@example.com", "@kiara.travels", "Video", new Date(now.getTime() - 2 * MIN),
    "Booked 3 calls before", "Jun 2026", "Can't wait! I want to plan my first solo trip with your tips."),
  call("demo_vikram", "Vikram Joshi", "vikram.j@example.com", "@vikram.runs", "Voice", new Date(now.getTime() + 8 * MIN),
    "First-time booking", "Dec 2026", "Quick question about training for my first half marathon."),
];
const later = new Date(now.getTime() + 135 * MIN);
if (later.getDate() === now.getDate()) {
  today.push(call("demo_sneha", "Sneha Pillai", "sneha.p@example.com", "@sneha.reads", "Video", later,
    "Booked 1 call before", "Oct 2026", "Following up on the book list you shared last time."));
} else {
  console.warn("It's late, so the 'Starts in 2h 15m' call would be tomorrow. Skipped it; run again earlier in the day to see it.");
}

// ---- Later days ----
const upcomingLater = [
  call("demo_aditya", "Aditya Bose", "aditya.b@example.com", "@aditya.eats", "Voice", onDay(2, 10, 30),
    "First-time booking", "Dec 2026", "Would love a quick chat about starting a food page."),
  call("demo_meera", "Meera Iyer", "meera.i@example.com", "@meera.makes", "Video", onDay(4, 12),
    "Booked 2 calls before", "Apr 2026", "Want your feedback on my new pottery reel series."),
  call("demo_ananya", "Ananya Rao", "ananya.r@example.com", "@ananya.fit", "Voice", onDay(6, 18),
    "First-time booking", "Nov 2026", "Need advice on a home workout routine."),
];

// ---- Requests ----
const conflictNote = "1 other request for this time · the first one you accept gets the slot";
const requests = [
  { ...request(6, "demo_priya", "Priya Sharma", "priya.s@example.com", "@priya.wellness", "Video", onDay(2, 16),
    "First-time booking", "Aug 2026", "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit."), conflict: conflictNote },
  { ...request(3, "demo_arjun", "Arjun Nair", "arjun.n@example.com", "@arjun.codes", "Video", onDay(2, 16),
    "Booked 1 call before", "Sep 2026", "Follow-up on our last chat. I started posting daily and want to talk about growth."), conflict: conflictNote },
  request(20, "demo_rohan", "Rohan Mehta", "rohan.m@example.com", "@rohan.lifts", "Voice", onDay(3, 11),
    "Booked 2 calls before", "Mar 2026", "Quick fitness Q&A, following up on your last reel."),
  { ...request(10, "demo_nimbus", "Nimbus Audio", "collabs@nimbus.example.com", "@nimbus.audio", "Video", onDay(5, 15),
    "Brand · First-time booking", "Dec 2026", "We'd like to discuss a paid collab for our new earbuds launch in January."), brand: true },
  // Arrived almost 48h ago → "Respond in" under an hour
  request(47.3, "demo_zara", "Zara Khan", "zara.k@example.com", "@zara.styles", "Voice", onDay(3, 12, 30),
    "First-time booking", "Dec 2026", "Quick styling questions for a wedding I'm attending next month."),
];

const upcoming = [...today, ...upcomingLater];
const month = now.toLocaleString("en-US", { month: "short" });
const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleString("en-US", { month: "long" });

all[user.id] = {
  setUp: true,
  availability,
  stats: [
    { label: "Total live streams", value: "48", delta: "+4" },
    { label: "Total video calls", value: "126", delta: "+9" },
    { label: "Total audio calls", value: "74", delta: "+6" },
    { label: "Total bookings", value: "200", delta: "+15" },
  ],
  summary: { brandRequests: 2, aiBrands: ["Glow Theory", "Trailhead Gear"], earned: 18600, earnedDelta: `+12% vs ${lastMonth}`, month },
  requests,
  upcoming,
  // Shown as warnings when blocking days that already have calls
  bookedCalls: upcoming.map((c) => ({ name: c.name, date: dayKey(new Date(c.startsAt)), label: `${c.date} · ${c.start} · ${c.type}` })),
  declined: [],
};

const tmp = `${bookingsFile}.seed.tmp`;
await fs.writeFile(tmp, JSON.stringify(all, null, 2) + "\n");
await fs.rename(tmp, bookingsFile);

console.log(`Demo bookings added for ${user.profile ? `${user.profile.first} ${user.profile.last}` : email}:`);
for (const c of today) console.log(`  today   ${c.time.padEnd(20)} ${c.name}`);
for (const c of upcomingLater) console.log(`  later   ${c.date.padEnd(12)} ${c.time.padEnd(20)} ${c.name}`);
for (const r of requests) console.log(`  request ${r.date.padEnd(12)} ${r.time.padEnd(20)} ${r.name}`);
