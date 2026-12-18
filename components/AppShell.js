"use client";
import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import { Video, X } from "./Icons";
import { api } from "@/lib/api";
import { callTiming, useNow } from "@/lib/callTiming";

// Call timing states come from each call's real start time (lib/callTiming.js):
//   more than 10 min away → C1, starts within 10 min → C48 + C51 notification,
//   started → C50 + C51b notification.
// ?call=soon or ?call=live previews a state on today's next call without waiting.
export function useCallState() {
  const [state, setState] = useState(null);
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("call");
    if (v === "soon" || v === "live") setState(v);
  }, []);
  return state;
}

// C51 / C51b — corner notification, shown on any dashboard page (not only Bookings).
function CallNotification({ force }) {
  const now = useNow();
  const [calls, setCalls] = useState(null);
  const [dismissed, setDismissed] = useState({});
  useEffect(() => {
    // Today's calls from data/bookings.json — checked again every 5 minutes
    const load = () => api("/api/bookings", { method: "GET" }).then(({ ok, data }) => ok && setCalls(data.upcoming.filter((u) => u.today)));
    load();
    const id = setInterval(load, 5 * 60000);
    return () => clearInterval(id);
  }, []);

  const call = calls?.find((u) => !u.startsAt || callTiming(u, now).state !== "done");
  const state = call && callTiming(call, now, force).state;
  const key = call && `call-note-${call.id}-${state}`;
  useEffect(() => { if (key) setDismissed((d) => ({ ...d, [key]: sessionStorage.getItem(key) === "1" })); }, [key]);

  if (!call || (state !== "soon" && state !== "live") || dismissed[key] !== false) return null;
  const close = () => { sessionStorage.setItem(key, "1"); setDismissed((d) => ({ ...d, [key]: true })); };
  const first = call.name.split(" ")[0];
  const live = state === "live";
  const timing = callTiming(call, now, force);

  return (
    <div className="call-note" role="alert">
      <button type="button" className="call-note-x" onClick={close} aria-label="Dismiss"><X size={14} /></button>
      <div className="call-note-row">
        <span className="avatar avatar-lg soft">{call.name[0]}</span>
        <div>
          <p className={`call-note-tag${live ? " live" : ""}`}>{live ? <><i /> Live now</> : `Starts in ${timing.startsIn}`}</p>
          <b>{live ? `${first} is waiting — your call has started` : `Your call with ${first} is coming up`}</b>
          <small>{call.name} · {call.type} · {call.duration} min</small>
        </div>
      </div>
      <div className="call-note-actions">
        <button className="btn btn-outline btn-sm2" onClick={close}>{live ? "Dismiss" : "Remind me in 5 min"}</button>
        <button className={`btn btn-sm2 ${live ? "btn-danger" : "btn-primary"}`} onClick={close}><Video /> {live ? "Join now" : "Open lobby"}</button>
      </div>
    </div>
  );
}

export default function AppShell({ children, onNavigate }) {
  const callState = useCallState();
  return (
    <div className="app">
      <Sidebar onNavigate={onNavigate} />
      <main className="main">{children}</main>
      <CallNotification force={callState} />
    </div>
  );
}
