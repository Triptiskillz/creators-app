import crypto from "crypto";
import { findByUsername } from "@/lib/users";
import { addRequest, getBookings } from "@/lib/bookingsStore";
import { dayKey, offersFor, openDays } from "@/lib/publicBooking";
import { fmtRange, fmt } from "@/lib/bookings";
import { isValidEmail, nameError } from "@/lib/validate";

// POST { type, date: "2026-12-18", minute, name, email, handle?, message }
// Anyone can call this (no login) — it's how fans book. Everything is checked here.
export async function POST(request, { params }) {
  const { username } = await params;
  const creator = await findByUsername(username);
  if (!creator) return Response.json({ error: "This booking page doesn't exist." }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const errors = {};
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const handle = String(body.handle || "").trim().replace(/^@?/, "@");
  const message = String(body.message || "").trim();
  errors.name = nameError(name, "Name");
  if (!isValidEmail(email)) errors.email = "Please enter a valid email address.";
  if (body.handle && !/^@[a-zA-Z0-9._]{1,30}$/.test(handle)) errors.handle = "Instagram handle can only use letters, numbers, . and _";
  if (message.length < 10) errors.message = "Tell the creator a little about the call (at least 10 characters).";
  if (message.length > 500) errors.message = "Message can be at most 500 characters.";
  if (Object.values(errors).some(Boolean)) return Response.json({ errors }, { status: 400 });

  const bookings = await getBookings(creator.id);
  const offer = offersFor(bookings.availability).find((o) => o.type === body.type);
  if (!bookings.setUp || !offer) return Response.json({ error: "This call type isn't available." }, { status: 400 });

  const minute = Number(body.minute);
  const free = (b) => openDays(b, offer.duration).find((d) => d.key === body.date)?.slots.some((s) => s.minute === minute);
  if (!free(bookings)) return Response.json({ error: "That time was just taken. Please pick another." }, { status: 409 });

  const [y, m, d] = String(body.date).split("-").map(Number);
  const start = new Date(y, m - 1, d, 0, minute);
  const req = {
    id: `r_${crypto.randomUUID()}`,
    name, first: name.split(/\s+/)[0], email,
    handle: body.handle ? handle : email.split("@")[0],
    type: offer.type, duration: offer.duration, price: offer.price,
    date: start.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
    day: { label: start.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(), num: start.getDate() },
    time: fmtRange([minute, minute + offer.duration]), start: fmt(minute),
    startsAt: start.toISOString(), createdAt: new Date().toISOString(),
    since: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
    quote: message.length > 90 ? `${message.slice(0, 87).trimEnd()}…` : message,
    message,
  };
  const res = await addRequest(creator.id, req, free);
  if (res.error === "taken") return Response.json({ error: "That time was just taken. Please pick another." }, { status: 409 });
  if (res.error) return Response.json({ error: "This creator isn't taking bookings right now." }, { status: 400 });
  return Response.json({ ok: true, when: `${req.date} · ${req.time}`, day: dayKey(start) }, { status: 201 });
}
