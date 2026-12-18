"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AppShell, { useCallState } from "@/components/AppShell";
import Modal from "@/components/Modal";
import Toast from "@/components/Toast";
import {
  Bell, Broadcast, Calendar, Check, Chevron, Clock, Dots, Message, PhoneCall, Sparkle, Trash, Trend, Video, Wallet,
} from "@/components/Icons";
import { rupees } from "@/lib/bookings";
import { api } from "@/lib/api";
import { useBookings } from "@/lib/useBookings";
import { callTiming, useNow } from "@/lib/callTiming";
import DeclineModal from "./DeclineModal";
import DetailsPanel from "./DetailsPanel";

const PLACEHOLDER_STATS = ["Total live streams", "Total video calls", "Total audio calls", "Total bookings"].map((label) => ({ label, delta: "" }));

// "Today, 4:00 PM" / "Wed 7, 6:00 PM" from an upcoming call
function whenLabel(u) {
  const [start] = u.time.split(" – ");
  const withHalf = /[AP]M$/.test(start) ? start : `${start} ${u.time.slice(-2)}`;
  return `${u.today ? "Today" : `${u.day.label[0]}${u.day.label.slice(1).toLowerCase()} ${u.day.num}`}, ${withHalf}`;
}

// "A", "A and B", "A, B and C"
const listNames = (n) => (n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`);

const TypeIcon = ({ type }) => (type === "Video" ? <Video /> : <PhoneCall />);

// C1 / C48 / C50 — Bookings: calls dashboard (fans)
export default function CallsPage() {
  const force = useCallState(); // null, or "soon" / "live" from ?call= to preview a state
  const now = useNow();
  const { data, setData, error } = useBookings();
  const requests = data?.requests ?? [];
  // Calls drop off once they're over (checked again every 20 seconds)
  const upcoming = (data?.upcoming ?? []).filter((u) => !u.startsAt || callTiming(u, now).state !== "done");
  const [busyId, setBusyId] = useState(null);
  const [declining, setDeclining] = useState(null);
  const [details, setDetails] = useState(null);   // { item, kind }
  const [cancelling, setCancelling] = useState(null); // an upcoming call, or "all"
  const [toast, setToast] = useState(null);

  // Every change goes to /api/bookings/… (data/bookings.json); the screen shows what the server saved.
  const apply = (patch) => setData((d) => ({ ...d, ...patch }));
  const fail = (msg) => setToast({ message: msg || "Something went wrong. Please try again." });

  const accept = async (r) => {
    setBusyId(r.id);
    const { ok, data: res } = await api(`/api/bookings/requests/${encodeURIComponent(r.id)}`, { body: { action: "accept" } });
    setBusyId(null);
    if (!ok) return fail(res.error);
    apply(res);
    setDetails(null);
    setToast({ message: `Call with ${r.first} confirmed · ${r.date} · ${r.start}` });
  };

  // C32 — after decline the request leaves the list and a nudge confirms the refund
  const decline = async (r, { reason, message } = {}) => {
    const { ok, data: res } = await api(`/api/bookings/requests/${encodeURIComponent(r.id)}`, { body: { action: "decline", reason, message } });
    setDeclining(null);
    setDetails(null);
    if (!ok) return fail(res.error);
    apply(res);
    setToast({
      message: `Request declined · ${r.first} is refunded ${rupees(r.price)}`,
      action: {
        label: "Undo",
        onClick: async () => {
          setToast(null);
          const { ok: ok2, data: res2 } = await api(`/api/bookings/requests/${encodeURIComponent(r.id)}`, { body: { action: "undo" } });
          if (!ok2) return fail(res2.error);
          apply(res2);
        },
      },
    });
  };

  const confirmCancel = async () => {
    const target = cancelling;
    const id = target === "all" ? "all" : target.id;
    const { ok, data: res } = await api(`/api/bookings/upcoming/${encodeURIComponent(id)}`, { method: "DELETE" });
    setCancelling(null);
    if (!ok) return fail(res.error);
    setToast({
      message: target === "all"
        ? `${upcoming.length} calls cancelled · Everyone gets a full refund`
        : `Call with ${target.name.split(" ")[0]} cancelled · ${rupees(target.price)} refunded`,
    });
    apply(res);
  };

  // C1 / C48 / C50 — the next call today drives the dark card and the row's Join button
  const next = upcoming.find((u) => u.today);
  const timingOf = (u) => (u.today ? callTiming(u, now, u === next ? force : null) : null);
  const brandRequests = data?.summary.brandRequests ?? 0;
  const aiBrands = data?.summary.aiBrands ?? [];

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <h1 className="page-title">Bookings</h1>
          <p className="page-sub" style={{ marginBottom: 0 }}>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <Link href="/bookings/availability" className="btn btn-outline btn-lg btn-white-bg"><Calendar /> Manage availability &amp; Pricing</Link>
      </div>

      {data && !data.setUp && (
        <div className="setup-note">
          <span><b>Your booking page isn&apos;t live yet.</b> Set your hours and prices so fans and brands can book you.</span>
          <Link href="/bookings/availability" className="btn btn-primary btn-sm">Set hours &amp; prices</Link>
        </div>
      )}

      <div className="stats">
        {(data?.stats ?? PLACEHOLDER_STATS).map((s) => (
          <div className="stat" key={s.label}>
            <div className="stat-top">
              <span className="stat-label"><span className="stat-icon"><Broadcast /></span>{s.label}</span>
              <b>{data ? s.value : <span className="skel" />}</b>
            </div>
            <p className="stat-delta"><Trend /> <span>{s.delta}</span> from last week</p>
          </div>
        ))}
      </div>
      <hr className="rule" />

      <div className="calls-grid">
        <div>
          <div className="past-link"><a href="#" onClick={(e) => e.preventDefault()}>Past calls <Chevron /></a></div>

          <div className="sec-head">
            <span className="sec-label">Needs your response <span className="count-pill">{requests.length}</span></span>
            <span className="muted small">Unanswered requests expire after 48h, or 2h before the call</span>
          </div>

          {error && <div className="empty">{error}</div>}
          {!data && !error && <div className="empty">Loading your requests…</div>}
          {data && requests.length === 0 && <div className="empty">You&apos;re all caught up — no requests waiting.</div>}

          {requests.map((r) => (
            <article className={`req${details?.item?.id === r.id ? " selected" : ""}`} key={r.id}>
              <div className="req-row">
                <span className="avatar avatar-sm soft">{r.name[0]}</span>
                <b className="req-name">{r.name}</b>
                <span className="req-type"><TypeIcon type={r.type} /> {r.type} · {r.duration} min</span>
                <b className="req-amount">{rupees(r.price)}</b>
              </div>
              <div className="req-row sub">
                <span className="muted">{r.handle} · {r.note}</span>
                <span className="respond"><Clock /> Respond in {r.respondIn}</span>
              </div>
              <p className="req-when"><Calendar /> {r.date} · {r.time}</p>
              {r.conflict && <p className="conflict"><Clock /> {r.conflict}</p>}
              {r.quote && <p className="req-quote">&ldquo;{r.quote}&rdquo;</p>}
              <div className="req-foot">
                <button type="button" className="text-link" onClick={() => setDetails({ item: r, kind: "request" })}>View details <Chevron /></button>
                <div className="req-btns">
                  <button className="btn btn-outline btn-sm2" onClick={() => setDeclining(r)}>Decline</button>
                  <button className="btn btn-primary btn-sm2" disabled={busyId === r.id} onClick={() => accept(r)}><Check /> {busyId === r.id ? "Accepting…" : "Accept"}</button>
                </div>
              </div>
            </article>
          ))}

          <div className="sec-head" style={{ marginTop: 32 }}>
            <span className="sec-label">Upcoming <span className="count-pill">{upcoming.length}</span></span>
          </div>

          {!data ? null : upcoming.length === 0 ? (
            <div className="empty">No upcoming calls. Share your booking link to get booked.</div>
          ) : (
            <div className="up-list">
              {upcoming.map((u) => (
                <UpcomingRow key={u.id} call={u} timing={timingOf(u)}
                  onDetails={() => setDetails({ item: u, kind: "upcoming" })}
                  onCancel={() => setCancelling(u)} />
              ))}
            </div>
          )}
          {/* C49 — one button to cancel every upcoming call */}
          {upcoming.length > 1 && (
            <div className="cancel-all"><button type="button" className="btn btn-danger" onClick={() => setCancelling("all")}>Cancel all upcoming calls</button></div>
          )}
        </div>

        <div className="side-col">
          {/* C32 — summary cards */}
          <div className="sum-grid">
            <div className="sum-card">
              <p><Bell /> Needs your response</p>
              <strong>{String(requests.length + brandRequests).padStart(2, "0")}</strong>
              <small>{requests.filter((r) => !r.brand).length} from fans · {requests.filter((r) => r.brand).length + brandRequests} from brands</small>
            </div>
            <div className="sum-card">
              <p><Calendar /> Upcoming this week</p>
              <strong>{String(upcoming.length).padStart(2, "0")}</strong>
              <small>{upcoming[0] ? `Next: ${whenLabel(upcoming[0])}` : "Nothing booked yet"}</small>
            </div>
          </div>
          <div className="sum-card wide">
            <p><Wallet /> Earned from calls · {data?.summary.month}</p>
            <strong>{rupees(data?.summary.earned ?? 0)}</strong>
            <small>{data?.summary.earnedDelta}</small>
          </div>
          {next && <NextCallCard call={next} timing={timingOf(next)} />}
          {brandRequests > 0 && (
            <a href="#" className="ai-card" onClick={(e) => e.preventDefault()}>
              <Sparkle />
              <span>Your AI agent spoke with {brandRequests} brand{brandRequests > 1 ? "s" : ""}{aiBrands.length ? ` — ${listNames(aiBrands)}` : ""}</span>
              <b>View all <Chevron /></b>
            </a>
          )}
        </div>
      </div>

      <Toast message={toast?.message} action={toast?.action} onDone={() => setToast(null)} duration={5000} />

      <DeclineModal key={declining?.id} request={declining} onClose={() => setDeclining(null)} onConfirm={(opts) => decline(declining, opts)} />

      <DetailsPanel item={details?.item} kind={details?.kind} onClose={() => setDetails(null)}
        onAccept={accept} onDecline={(r) => { setDetails(null); setDeclining(r); }} />

      <Modal open={!!cancelling} onClose={() => setCancelling(null)} width={440} labelledBy="cancel-title">
        <h2 className="modal-title sm" id="cancel-title">
          {cancelling === "all" ? `Cancel all ${upcoming.length} upcoming calls?` : `Cancel your call with ${cancelling?.name?.split(" ")[0]}?`}
        </h2>
        <p className="modal-sub">
          {cancelling === "all"
            ? "Everyone gets their money back automatically, plus your booking link to pick another time."
            : `${cancelling?.name?.split(" ")[0]} gets ${cancelling ? rupees(cancelling.price) : ""} back automatically, plus your booking link to pick another time.`}
        </p>
        <div className="modal-actions grid">
          <button className="btn btn-outline" onClick={() => setCancelling(null)}>Keep {cancelling === "all" ? "calls" : "call"}</button>
          <button className="btn btn-danger" onClick={confirmCancel}>{cancelling === "all" ? "Cancel all calls" : "Cancel call"}</button>
        </div>
      </Modal>
    </AppShell>
  );
}

// C1 (in 2h 15m) / C48 (join window open) / C50 (call has started)
function NextCallCard({ call, timing }) {
  const live = timing.state === "live", soon = timing.state === "soon";
  return (
    <div className="next-card">
      <div className="next-top">
        <span className="next-pill">{live ? "Live now" : "Next call"}</span>
        <span>{live ? `Started ${timing.startedAgo}` : `in ${timing.startsIn}`}</span>
      </div>
      <div className="next-who">
        <span className="avatar avatar-lg dark">{call.name[0]}</span>
        <div>
          <b>{call.name}</b>
          <small>Today · {timing.startClock} · {call.type} · {call.duration} min</small>
        </div>
      </div>
      {live ? <button className="btn btn-danger btn-block">Join now</button>
        : soon ? <button className="btn btn-white btn-block">Join call</button>
        : <button className="btn btn-block next-disabled" disabled>Opens at {timing.opensAt}</button>}
      <p className="next-foot">{live ? `${call.name.split(" ")[0]} is waiting for you.` : soon ? `Check your camera and mic in the lobby before ${call.name.split(" ")[0]} joins.` : "You can join 10 minutes before the call."}</p>
    </div>
  );
}

function UpcomingRow({ call, timing, onDetails, onCancel }) {
  const callState = timing?.state;
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const fn = (e) => !ref.current?.contains(e.target) && setMenu(false);
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [menu]);

  return (
    <div className="up-row">
      <div className={`date-block${call.today ? " today" : ""}`}><small>{call.day.label}</small><b>{call.day.num}</b></div>
      <span className="avatar avatar-sm soft">{call.name[0]}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <b className="up-name">{call.name}</b>
        <p className="up-meta"><TypeIcon type={call.type} /> {call.time} · {call.type} · {call.duration} min · {rupees(call.price)}</p>
      </div>

      {callState === "live" ? (
        <><span className="live-pill"><i /> Live</span><button className="btn btn-danger btn-sm2"><Video /> Join now</button></>
      ) : callState === "soon" ? (
        <><span className="soon-pill"><Clock /> Starts in {timing.startsIn}</span><button className="btn btn-primary btn-sm2"><Video /> Join</button></>
      ) : callState === "later" ? (
        <span className="muted small row-gap"><Clock /> Starts in {timing.startsIn}</span>
      ) : (
        <button className="btn btn-outline btn-sm2" onClick={onDetails}>Details</button>
      )}

      {/* ⋯ menu for a single call */}
      <div className="menu-wrap" ref={ref}>
        <button type="button" className="dots" aria-label={`More options for ${call.name}`} aria-expanded={menu} onClick={() => setMenu(!menu)}><Dots /></button>
        {menu && (
          <div className="popover menu" role="menu">
            <button role="menuitem" onClick={() => { setMenu(false); onDetails(); }}><Calendar /> View details</button>
            <button role="menuitem" onClick={() => setMenu(false)}><Message /> Message {call.name.split(" ")[0]}</button>
            <hr />
            <button role="menuitem" className="danger" onClick={() => { setMenu(false); onCancel(); }}><Trash /> Cancel call</button>
          </div>
        )}
      </div>
    </div>
  );
}
