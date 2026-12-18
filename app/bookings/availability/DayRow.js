"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Plus, X } from "@/components/Icons";
import { DAYS, fmtRange } from "@/lib/bookings";
import TimeSelect from "./TimeSelect";

const sameSlots = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// One row of "Weekly hours": checkbox, day, time slots, + (C25), Copy (C26).
export default function DayRow({ day, enabled, slots, allHours, allEnabled, onToggle, onChange, onCopy }) {
  const [adding, setAdding] = useState(null); // { start, end } while the inline editor is open
  const [copyOpen, setCopyOpen] = useState(false);

  // A slot's end time counts as "in use" too, matching the Figma dropdown
  const inSlot = (t) => slots.some(([a, b]) => t >= a && t <= b);
  const startDisabled = (t) => (inSlot(t) ? "In use" : false);
  const endDisabled = (t) => {
    if (adding?.start == null) return false;
    if (t <= adding.start) return true;
    if (slots.some(([a, b]) => t > a && t <= b)) return "In use";
    return slots.some(([a, b]) => adding.start < a && t > a); // would swallow another slot
  };

  const openEditor = () => {
    // Suggest the hour right after the last slot
    const last = slots.length ? slots[slots.length - 1][1] : 9 * 60;
    const start = Math.min(last + 60, 22 * 60);
    setAdding({ start, end: Math.min(start + 120, 23 * 60 + 30) });
  };

  const confirm = () => {
    if (adding.start == null || adding.end == null || adding.end <= adding.start) return;
    onChange([...slots, [adding.start, adding.end]].sort((x, y) => x[0] - y[0]));
    setAdding(null);
  };

  return (
    <div className={`day-row${enabled ? "" : " off"}`}>
      <label className="day-name">
        <input type="checkbox" className="cbox" checked={enabled} onChange={(e) => onToggle(e.target.checked)} />
        <span>{day}</span>
      </label>

      <div className="day-slots">
        {!enabled ? (
          <span className="unavail">Unavailable</span>
        ) : (
          <>
            <div className="slot-line">
              {slots.map((s, i) => (
                <span className="slot" key={i}>
                  {fmtRange(s)}
                  <button type="button" className="slot-x" aria-label={`Remove ${fmtRange(s)}`}
                    onClick={() => onChange(slots.filter((_, j) => j !== i))}><X size={12} /></button>
                </span>
              ))}
              {!adding && (
                <button type="button" className="icon-btn" onClick={openEditor} aria-label={`Add hours on ${day}`}><Plus /></button>
              )}
            </div>
            {adding && (
              <div className="slot-editor">
                <TimeSelect label="Start time" value={adding.start} isDisabled={startDisabled}
                  onChange={(start) => setAdding((a) => ({ start, end: a.end != null && a.end > start ? a.end : null }))} />
                <span className="muted">–</span>
                <TimeSelect label="End time" value={adding.end} isDisabled={endDisabled}
                  onChange={(end) => setAdding((a) => ({ ...a, end }))} />
                <button type="button" className="icon-btn dark" onClick={confirm} disabled={adding.end == null} aria-label="Add these hours"><Check /></button>
                <button type="button" className="icon-btn" onClick={() => setAdding(null)} aria-label="Cancel"><X /></button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="copy-wrap">
        <button type="button" className={`copy-link${copyOpen ? " on" : ""}`} onClick={() => setCopyOpen(!copyOpen)} disabled={!enabled || !slots.length}>Copy</button>
        {copyOpen && (
          <CopyPopover day={day} slots={slots} allHours={allHours} allEnabled={allEnabled}
            onClose={() => setCopyOpen(false)} onApply={(days) => { onCopy(days); setCopyOpen(false); }} />
        )}
      </div>
    </div>
  );
}

// C26 / C26b — Copy hours (Popover). Days that already have the same hours are
// greyed out ("Same hours"); turned-off days say "Turns it on".
function CopyPopover({ day, slots, allHours, allEnabled, onClose, onApply }) {
  const ref = useRef(null);
  const others = DAYS.filter((d) => d !== day);
  const [picked, setPicked] = useState([]);

  useEffect(() => {
    // Clicks on the popover or its own "Copy" link don't count as outside
    const onDown = (e) => !ref.current?.parentElement?.contains(e.target) && onClose();
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [onClose]);

  const matches = (d) => allEnabled[d] && sameSlots(allHours[d], slots);
  const same = others.filter(matches);
  const toggle = (d) => setPicked((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));
  const short = (d) => d.slice(0, 3);
  const list = (ds) => (ds.length > 1 ? `${ds.slice(0, -1).map(short).join(", ")} and ${short(ds[ds.length - 1])}` : short(ds[0]));

  return (
    <div className="popover copy-pop" ref={ref} role="dialog" aria-label={`Copy ${day}'s hours`}>
      <p className="pop-title">Copy {day}&apos;s hours to</p>
      <p className="pop-sub">{slots.map(fmtRange).join(", ")}</p>
      {same.length > 0 && (
        <p className="pop-note">{list(same)} already {same.length > 1 ? "have" : "has"} these hours — nothing to copy there.</p>
      )}
      {others.map((d) => {
        const isSame = matches(d);
        return (
          <label className={`pop-check${isSame ? " same" : ""}`} key={d}>
            <input type="checkbox" className="cbox" checked={isSame || picked.includes(d)} disabled={isSame} onChange={() => toggle(d)} />
            {d}
            {isSame ? <small>Same hours</small> : !allEnabled[d] ? <small>Turns it on</small> : null}
          </label>
        );
      })}
      <p className="pop-foot">Replaces the hours on the days you pick.</p>
      <div className="pop-actions">
        <button type="button" className="btn btn-outline btn-sm2" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary btn-sm2" disabled={!picked.length} onClick={() => onApply(picked)}>
          {picked.length === 1 ? `Copy to ${picked[0]}` : picked.length ? `Copy to ${picked.length} days` : "Copy"}
        </button>
      </div>
    </div>
  );
}
