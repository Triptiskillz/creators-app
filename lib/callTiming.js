"use client";
import { useEffect, useState } from "react";

// Where a call is right now, from its real start time:
//   later → more than 10 min away ("Starts in 2h 15m", button "Opens at 3:50 PM")
//   soon  → 10 min or less away   ("Starts in 8 min", Join)
//   live  → has started            ("Started 2 min ago", Join now)
//   done  → over
// `force` ("soon" | "live", from ?call=) shows a state without waiting for the clock.
const MIN = 60000;
export const JOIN_WINDOW = 10 * MIN;

const clock = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const span = (mins) => (mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)}h${mins % 60 ? ` ${mins % 60}m` : ""}`);

export function callTiming(call, now = new Date(), force) {
  if (!call.startsAt) {
    // Older sample data without a real time: Figma's example text
    const start = call.time.split(" – ")[0];
    return {
      state: force || "later", startsIn: force === "soon" ? "8 min" : "2h 15m", startedAgo: "2 min ago",
      opensAt: "3:50 PM", startClock: /[AP]M$/.test(start) ? start : `${start} ${call.time.slice(-2)}`,
    };
  }
  const start = new Date(call.startsAt).getTime();
  const end = start + call.duration * MIN;
  const t = now.getTime();
  const state = force || (t >= end ? "done" : t >= start ? "live" : start - t <= JOIN_WINDOW ? "soon" : "later");
  const ago = Math.floor((t - start) / MIN);
  return {
    state,
    startsIn: force === "soon" && start - t > JOIN_WINDOW ? "8 min" : span(Math.max(1, Math.ceil((start - t) / MIN))),
    startedAgo: force === "live" && t < start ? "2 min ago" : ago < 1 ? "just now" : `${ago} min ago`,
    opensAt: clock(new Date(start - JOIN_WINDOW)),
    startClock: clock(new Date(start)),
  };
}

// The current time, updated every 20 seconds, so call states change on their own.
export function useNow(every = 20000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}
