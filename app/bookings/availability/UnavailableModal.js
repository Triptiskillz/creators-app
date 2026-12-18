"use client";
import { useState } from "react";
import Modal from "@/components/Modal";
import { Calendar, ChevronLeft, Chevron, Warning } from "@/components/Icons";

// The mock "today" lines up with the Figma frame (dates before Oct 12, 2026 are greyed).
export const MOCK_TODAY = new Date(2026, 9, 12);

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const dayKey = (d) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
const between = (d, a, b) => dayKey(d) >= dayKey(a) && dayKey(d) <= dayKey(b);
const short = (d) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const daysBetween = (a, b) => Math.round((b - a) / 86400000) + 1;

// C27 — Add unavailable days (Modal)
export default function UnavailableModal({ open, onClose, existing, onAdd, bookedCalls = [] }) {
  const [month, setMonth] = useState(new Date(MOCK_TODAY.getFullYear(), MOCK_TODAY.getMonth(), 1));
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);
  const [note, setNote] = useState("");

  const reset = () => { setStart(null); setEnd(null); setNote(""); };
  const close = () => { reset(); onClose(); };

  const isTaken = (d) => existing.some((u) => between(d, u.start, u.end));
  const isPast = (d) => dayKey(d) < dayKey(MOCK_TODAY);

  const pick = (d) => {
    if (!start || end) { setStart(d); setEnd(null); return; }
    if (dayKey(d) < dayKey(start)) { setStart(d); return; }
    // Don't let a range run over days that are already unavailable
    for (let x = new Date(start); dayKey(x) <= dayKey(d); x.setDate(x.getDate() + 1)) {
      if (isTaken(x)) { setStart(d); return; }
    }
    setEnd(d);
  };

  const rangeEnd = end || start;
  const clashes = start ? bookedCalls.filter((c) => between(c.date, start, rangeEnd)) : [];

  // Build the month grid, Monday first
  const first = month.getDay() === 0 ? 6 : month.getDay() - 1;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const takenThisMonth = existing.filter((u) => u.start.getMonth() === month.getMonth() && u.start.getFullYear() === month.getFullYear());

  const canGoBack = month > new Date(MOCK_TODAY.getFullYear(), MOCK_TODAY.getMonth(), 1);

  return (
    <Modal open={open} onClose={close} width={560} showClose labelledBy="unavail-title">
      <h2 className="modal-title" id="unavail-title">Add unavailable days</h2>
      <p className="modal-sub">Pick the days you&apos;re not available. No one can book you on these days.</p>

      <div className="cal">
        <div className="cal-head">
          <button type="button" className="cal-nav" disabled={!canGoBack} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month"><ChevronLeft /></button>
          <b>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</b>
          <button type="button" className="cal-nav" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month"><Chevron /></button>
        </div>
        <div className="cal-grid">
          {WEEK.map((w) => <span key={w} className="cal-wd">{w}</span>)}
          {cells.map((d, i) => {
            if (!d) return <span key={`e${i}`} />;
            const disabled = isPast(d) || isTaken(d);
            const isStart = start && dayKey(d) === dayKey(start);
            const isEnd = rangeEnd && dayKey(d) === dayKey(rangeEnd);
            const inRange = start && rangeEnd && between(d, start, rangeEnd) && !isStart && !isEnd;
            return (
              <button type="button" key={i} disabled={disabled} onClick={() => pick(d)}
                className={`cal-day${isStart || isEnd ? " sel" : ""}${inRange ? " range" : ""}${isStart && end && !isEnd ? " sel-start" : ""}${isEnd && start && !isStart ? " sel-end" : ""}`}>
                {d.getDate()}
              </button>
            );
          })}
        </div>
        {takenThisMonth.map((u) => (
          <p key={u.id} className="cal-foot">{u.start.toLocaleDateString("en-US", { month: "short" })} {u.start.getDate()}–{u.end.getDate()} is already unavailable{u.note ? ` (${u.note})` : ""}</p>
        ))}
      </div>

      {start && (
        <div className="range-bar">
          <Calendar />
          <b>{end && dayKey(end) !== dayKey(start) ? `${short(start)} – ${short(end)}` : short(start)} · {daysBetween(start, rangeEnd)} day{daysBetween(start, rangeEnd) > 1 ? "s" : ""} unavailable</b>
        </div>
      )}

      <label className="label" htmlFor="unavail-note" style={{ marginTop: 18 }}>Note for yourself (optional)</label>
      <input id="unavail-note" className="input" placeholder="e.g. Goa shoot" value={note} onChange={(e) => setNote(e.target.value)} />

      {clashes.length > 0 && (
        <div className="warn-box">
          <p className="warn-title"><Warning /> {clashes.length} booked call{clashes.length > 1 ? "s" : ""} fall{clashes.length > 1 ? "" : "s"} on these days</p>
          {clashes.map((c) => (
            <p key={c.name} className="warn-row"><b>{c.name}</b> <span>{c.label}</span></p>
          ))}
          <p className="warn-foot">These calls stay booked. If you can&apos;t make one, cancel it from Upcoming — they&apos;ll get your booking link to pick another time.</p>
        </div>
      )}

      <div className="modal-actions end">
        <button type="button" className="btn btn-outline" onClick={close}>Cancel</button>
        <button type="button" className="btn btn-primary" disabled={!start}
          onClick={() => { onAdd({ id: String(Date.now()), start, end: rangeEnd, note: note.trim() }); reset(); }}>
          Add unavailable days
        </button>
      </div>
    </Modal>
  );
}
