// Turn stored requests/calls into what the screens show (live "Respond in", "Today").
const H = 3600000;

// Requests expire 48h after they arrive, or 2h before the call — whichever is first
function respondIn(r, now) {
  const deadline = Math.min(new Date(r.createdAt).getTime() + 48 * H, new Date(r.startsAt).getTime() - 2 * H);
  const left = deadline - now.getTime();
  if (left <= 0) return "under 1h";
  return left < H ? `${Math.ceil(left / 60000)}m` : `${Math.floor(left / H)}h`;
}

export function presentRequests(requests, now = new Date()) {
  return requests.map((r) => (r.createdAt ? { ...r, respondIn: respondIn(r, now) } : r));
}

export function presentUpcoming(upcoming, now = new Date()) {
  return upcoming
    .filter((c) => !c.startsAt || new Date(c.startsAt).getTime() + c.duration * 60000 > now.getTime()) // finished calls drop off
    .map((c) => {
      if (!c.startsAt) return c;
      const today = new Date(c.startsAt).toDateString() === now.toDateString();
      return { ...c, today, day: today ? { ...c.day, label: "TODAY" } : c.day };
    })
    .sort((x, y) => (x.startsAt && y.startsAt ? new Date(x.startsAt) - new Date(y.startsAt) : 0));
}
