"use client";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "@/components/Icons";
import { TIME_OPTIONS, fmt } from "@/lib/bookings";

// C25 — time dropdown used when adding hours. Times that are already
// inside the day's hours are greyed out with an "In use" label.
export default function TimeSelect({ value, onChange, isDisabled, autoOpen = false, label }) {
  const [open, setOpen] = useState(autoOpen);
  const ref = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    // Scroll only the list (not the page) so the selected time is centered
    const list = listRef.current, sel = list?.querySelector("[aria-selected=true]");
    if (list && sel) list.scrollTop = sel.offsetTop - list.clientHeight / 2 + sel.offsetHeight / 2;
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div className="tsel" ref={ref}>
      <button type="button" className={`tsel-btn${open ? " open" : ""}`} onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} aria-label={label}>
        {value == null ? "Select" : fmt(value)} <ChevronDown />
      </button>
      {open && (
        <div className="tsel-menu">
          <ul role="listbox" ref={listRef}>
            {TIME_OPTIONS.map((t) => {
              const disabled = isDisabled(t);
              const selected = t === value;
              return (
                <li key={t} role="option" aria-selected={selected} aria-disabled={disabled}
                  className={`${disabled ? "disabled" : ""}${selected ? " selected" : ""}`}
                  onClick={() => { if (!disabled) { onChange(t); setOpen(false); } }}>
                  {fmt(t)}
                  {typeof disabled === "string" ? <small>{disabled}</small> : selected ? <Check /> : null}
                </li>
              );
            })}
          </ul>
          <p className="tsel-hint">Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  );
}
