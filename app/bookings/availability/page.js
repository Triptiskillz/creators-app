"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import Modal from "@/components/Modal";
import Toast from "@/components/Toast";
import { ArrowLeft, ArrowUpRight, Calendar, ChevronDown, Dollar, Globe, Shield, X } from "@/components/Icons";
import { DAYS, DEFAULT_RULES, RULE_OPTIONS, TIMEZONES } from "@/lib/bookings";
import { api } from "@/lib/api";
import { toDay, useBookings } from "@/lib/useBookings";
import DayRow from "./DayRow";
import UnavailableModal from "./UnavailableModal";

const snapshot = (s) => JSON.stringify(s);

// C5 / C25 / C26 / C27 / C40 / C40b / C41 / C42 — Availability & pricing
export default function AvailabilityPage() {
  const { data, error } = useBookings();
  // Wait for the saved availability before showing the editor
  if (!data) {
    return (
      <AppShell>
        <p className="empty" style={{ marginTop: 40 }}>{error || "Loading your availability…"}</p>
      </AppShell>
    );
  }
  return <AvailabilityEditor initial={data.availability} bookedCalls={data.bookedCalls} bookingPath={data.bookingPath} setUp={data.setUp} />;
}

function AvailabilityEditor({ initial, bookedCalls, bookingPath, setUp }) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [live, setLive] = useState(setUp);
  const [tab, setTab] = useState("availability");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [unavailOpen, setUnavailOpen] = useState(false);
  const [leaveTo, setLeaveTo] = useState(null);        // C41: href we're trying to leave to
  const [switchTabOpen, setSwitchTabOpen] = useState(false); // C42

  const dirty = snapshot(state) !== snapshot(saved);
  const set = (patch) => setState((s) => ({ ...s, ...patch }));

  // Warn on browser refresh / close with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const fn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [dirty]);

  // Saves to data/bookings.json. The first save also finishes setup, so the
  // first-time landing page stops showing. Resolves true when saved.
  const doSave = useCallback(async () => {
    setSaving(true);               // C40 — "Saving…"
    const { ok, data } = await api("/api/bookings/availability", {
      method: "PUT",
      body: { ...state, unavailable: state.unavailable.map((u) => ({ ...u, start: toDay(u.start), end: toDay(u.end) })) },
    });
    setSaving(false);
    if (!ok) {
      setToast(data.error || "Couldn't save. Please try again.");
      return false;
    }
    setSaved(state);
    setLive(true); // the first save makes the booking page live
    setToast(tab === "pricing" ? "Prices saved · Your booked calls stay as they are" : "Availability saved · Your booked calls stay as they are"); // C40b
    return true;
  }, [state, tab]);

  // Sidebar + back link go through here so we can stop and ask (C41)
  const guardNav = (e, href) => {
    if (!dirty) return;
    e.preventDefault();
    setLeaveTo(href);
  };

  const switchTab = (next) => {
    if (next === tab) return;
    if (dirty && tab === "availability") return setSwitchTabOpen(true);
    setTab(next);
  };

  const hoursChanged = useMemo(
    () => snapshot([saved.hours, saved.enabled]) !== snapshot([state.hours, state.enabled]),
    [saved, state.hours, state.enabled],
  );

  const backHref = "/bookings/calls";

  return (
    <AppShell onNavigate={guardNav}>
      <Link href={backHref} className="crumb" onClick={(e) => guardNav(e, backHref)}><ArrowLeft size={14} /> Bookings</Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Availability &amp; pricing</h1>
          <p className="page-sub" style={{ marginBottom: 0 }}>Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="page-actions">
          <label className="pill-select">
            <Globe />
            <select value={state.timezone} onChange={(e) => set({ timezone: e.target.value })} aria-label="Time zone">
              {TIMEZONES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <ChevronDown />
          </label>
          <button className="btn btn-primary btn-lg" disabled={!dirty || saving} onClick={doSave} data-saving={saving || undefined}>
            {saving ? "Saving…" : tab === "pricing" ? "Save prices" : "Save availability"}
          </button>
        </div>
      </div>

      <div className="seg" role="tablist">
        <button role="tab" aria-selected={tab === "availability"} className={tab === "availability" ? "on" : ""} onClick={() => switchTab("availability")}><Calendar /> Availability</button>
        <button role="tab" aria-selected={tab === "pricing"} className={tab === "pricing" ? "on" : ""} onClick={() => switchTab("pricing")}><Dollar /> Pricing</button>
      </div>

      {tab === "availability" ? (
        <div className="avail-grid">
          <section className="card">
            <h2 className="card-title">Weekly hours</h2>
            <p className="card-sub">Set when you&apos;re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent&apos;s hours while it&apos;s on.</p>
            <div className="days">
              {DAYS.map((d) => (
                <DayRow key={d} day={d} enabled={state.enabled[d]} slots={state.hours[d]}
                  allHours={state.hours} allEnabled={state.enabled}
                  onToggle={(on) => set({
                    enabled: { ...state.enabled, [d]: on },
                    // Turning a day on with no hours gives it a sensible default
                    hours: on && !state.hours[d].length ? { ...state.hours, [d]: [[600, 1080]] } : state.hours,
                  })}
                  onChange={(slots) => set({ hours: { ...state.hours, [d]: slots } })}
                  onCopy={(days) => {
                    const hours = { ...state.hours }, enabled = { ...state.enabled };
                    days.forEach((x) => { hours[x] = state.hours[d].map((s) => [...s]); enabled[x] = true; });
                    set({ hours, enabled });
                  }}
                />
              ))}
            </div>
            <p className="info-box"><Shield /> <span>Changes to your hours only apply to new bookings — calls already booked won&apos;t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</span></p>
          </section>

          <div className="side-col">
            <section className="card sm">
              <h2 className="card-title sm">Unavailable days</h2>
              <p className="card-sub sm">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              {state.unavailable.map((u) => (
                <div className="unavail-item" key={u.id}>
                  <div className="unavail-date">
                    <small>{u.start.toLocaleDateString("en-US", { month: "short" }).toUpperCase()}</small>
                    <b>{u.start.getDate()}{u.end.getTime() !== u.start.getTime() ? `–${u.end.getDate()}` : ""}</b>
                  </div>
                  <div style={{ flex: 1 }}>
                    <b>{u.note || "Unavailable"}</b>
                    <small>Unavailable all day</small>
                  </div>
                  <button type="button" className="ghost-x" aria-label="Remove" onClick={() => set({ unavailable: state.unavailable.filter((x) => x.id !== u.id) })}><X /></button>
                </div>
              ))}
              <button type="button" className="btn btn-outline btn-block btn-white-bg" onClick={() => setUnavailOpen(true)}>Add unavailable days</button>
            </section>

            <section className="card sm">
              <h2 className="card-title sm">Booking rules</h2>
              <p className="card-sub sm">Recommended settings — most creators keep these.</p>
              {[["breakBetween", "Break between calls"], ["notice", "Notice before a booking"], ["bookAhead", "Book up to"]].map(([k, label]) => (
                <div className="rule-row" key={k}>
                  <span>{label}</span>
                  <label className="pill-select soft">
                    <select value={state.rules[k]} onChange={(e) => set({ rules: { ...state.rules, [k]: e.target.value } })} aria-label={label}>
                      {RULE_OPTIONS[k].map((o) => <option key={o}>{o}</option>)}
                    </select>
                    <ChevronDown />
                  </label>
                </div>
              ))}
              <button type="button" className="link-btn" style={{ marginTop: 4 }} onClick={() => set({ rules: DEFAULT_RULES })}>Reset to recommended</button>
            </section>

            <section className="card sm">
              <h2 className="card-title sm">Barter collaborations</h2>
              <p className="card-sub sm">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
              <p className="barter-status"><i /> Available to you — under 10,000 Instagram followers</p>
              <p className="card-sub sm" style={{ marginBottom: 0 }}>AI never takes a barter call, even if your AI agent is on. You&apos;ll handle those yourself.</p>
            </section>
          </div>
        </div>
      ) : (
        <PricingTab prices={state.prices} onChange={(prices) => set({ prices })} />
      )}

      <BookingLinkDock path={bookingPath} live={live} onToast={setToast} />

      <Toast message={toast} onDone={() => setToast("")} />

      <UnavailableModal bookedCalls={bookedCalls} open={unavailOpen} onClose={() => setUnavailOpen(false)} existing={state.unavailable}
        onAdd={(u) => { set({ unavailable: [...state.unavailable, u].sort((a, b) => a.start - b.start) }); setUnavailOpen(false); }} />

      {/* C41 — leaving the page with unsaved changes */}
      <Modal open={!!leaveTo} onClose={() => setLeaveTo(null)} width={440} labelledBy="leave-title">
        <h2 className="modal-title sm" id="leave-title">Save changes to availability?</h2>
        <p className="modal-sub">{hoursChanged ? "You changed your weekly hours." : "You have unsaved changes."} If you leave now, these changes won&apos;t be saved.</p>
        <div className="modal-actions grid">
          <button className="btn btn-outline" onClick={() => { const to = leaveTo; setState(saved); setLeaveTo(null); router.push(to); }}>Discard</button>
          <button className="btn btn-primary" disabled={saving} onClick={async () => { const to = leaveTo; if (!(await doSave())) return setLeaveTo(null); setLeaveTo(null); router.push(to); }}>{saving ? "Saving…" : "Save and leave"}</button>
        </div>
        <button className="link-btn center" onClick={() => setLeaveTo(null)}>Keep editing</button>
      </Modal>

      {/* C42 — switching to Pricing with unsaved availability */}
      <Modal open={switchTabOpen} onClose={() => setSwitchTabOpen(false)} width={440} labelledBy="switch-title">
        <h2 className="modal-title sm" id="switch-title">Save changes to availability?</h2>
        <p className="modal-sub">You changed your weekly hours. Save them before you switch to Pricing, or they&apos;ll be lost.</p>
        <div className="modal-actions grid">
          <button className="btn btn-outline" onClick={() => { setState(saved); setSwitchTabOpen(false); setTab("pricing"); }}>Discard</button>
          <button className="btn btn-primary" disabled={saving} onClick={async () => { const ok = await doSave(); setSwitchTabOpen(false); if (ok) setTab("pricing"); }}>{saving ? "Saving…" : "Save availability"}</button>
        </div>
        <button className="link-btn center" onClick={() => setSwitchTabOpen(false)}>Stay on Availability</button>
      </Modal>
    </AppShell>
  );
}

// The Pricing tab has no frame in the Figma file, so this is a simple version in the same style.
function PricingTab({ prices, onChange }) {
  const rows = [
    { key: "video", label: "Video call", sub: "30 min · Fans see this price on your booking page" },
    { key: "voice", label: "Voice call", sub: "15 min · Fans see this price on your booking page" },
  ];
  return (
    <section className="card" style={{ maxWidth: 716 }}>
      <h2 className="card-title">Call prices</h2>
      <p className="card-sub">What fans pay for each call. Brand calls are priced per deal.</p>
      <div className="days">
        {rows.map((r) => (
          <div className="day-row" key={r.key}>
            <label className="day-name" style={{ width: 200 }}>
              <input type="checkbox" className="cbox" checked={prices[`${r.key}On`]} onChange={(e) => onChange({ ...prices, [`${r.key}On`]: e.target.checked })} />
              <span>{r.label}</span>
            </label>
            <p className="muted small" style={{ flex: 1 }}>{r.sub}</p>
            <label className="price-input">
              <span>₹</span>
              <input type="number" min={0} step={100} value={prices[r.key]} disabled={!prices[`${r.key}On`]}
                onChange={(e) => onChange({ ...prices, [r.key]: Number(e.target.value) })} aria-label={`${r.label} price`} />
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}

// "Your booking page" — the public page fans book from (/c/username)
function BookingLinkDock({ path, live, onToast }) {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const url = `${origin}${path}`;
  const shown = origin ? `${window.location.host}${path}` : path;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers / non-secure pages: copy through a hidden text box
      const t = document.createElement("textarea");
      t.value = url; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      const ok = document.execCommand("copy");
      t.remove();
      if (!ok) return onToast(`Couldn't copy — your link is ${url}`);
    }
    onToast(live ? "Booking link copied" : "Link copied · Save your availability so fans can book");
  };

  return (
    <div className="link-dock">
      <Globe />
      <div style={{ minWidth: 0 }}><small>Your booking page{live ? "" : " · not live until you save"}</small><b className="truncate" style={{ display: "block" }}>{shown}</b></div>
      <button type="button" className="btn btn-outline btn-sm pill" onClick={copy}>Copy</button>
      <a href={path} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm pill"><ArrowUpRight /> Open</a>
    </div>
  );
}
