"use client";
import { useMemo, useState } from "react";
import { Calendar, Check, Clock, PhoneCall, Video } from "@/components/Icons";
import { api } from "@/lib/api";
import { rupees } from "@/lib/bookings";

export default function BookingForm({ username, first, offers, days, timezone }) {
  const [type, setType] = useState(offers[0].type);
  const offer = offers.find((o) => o.type === type);
  const list = days[type];
  const firstOpen = useMemo(() => list.find((d) => d.slots.length)?.key ?? null, [list]);
  const [date, setDate] = useState(firstOpen);
  const [minute, setMinute] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", handle: "", message: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);

  const day = list.find((d) => d.key === date);
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: undefined, form: undefined })); };

  const pickType = (t) => {
    setType(t);
    setMinute(null);
    // keep the same day if it has times for this call length
    if (!days[t].find((d) => d.key === date)?.slots.length) setDate(days[t].find((d) => d.slots.length)?.key ?? null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (minute == null) next.time = "Pick a time for your call.";
    if (!form.name.trim()) next.name = "Name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Please enter a valid email address.";
    if (form.message.trim().length < 10) next.message = `Tell ${first} a little about the call (at least 10 characters).`;
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    const { ok, data } = await api(`/api/public/${encodeURIComponent(username)}/request`, { body: { type, date, minute, ...form } });
    setBusy(false);
    if (!ok) {
      if (data.errors) return setErrors(data.errors);
      return setErrors({ form: data.error || "Something went wrong. Please try again." });
    }
    setSent(data.when);
  };

  if (sent) {
    return (
      <div className="bk-sent" role="status">
        <span className="bk-sent-icon"><Check size={22} /></span>
        <h2>Request sent!</h2>
        <p>{offer.type} call · {offer.duration} min · {sent}</p>
        <p className="muted">{first} has 48 hours to accept. You&apos;re only charged {rupees(offer.price)} if they do — otherwise nothing is taken.</p>
        <button type="button" className="btn btn-outline" onClick={() => { setSent(null); setMinute(null); setForm({ name: "", email: "", handle: "", message: "" }); }}>Book another call</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2 className="bk-step">1. Choose a call</h2>
      <div className="bk-offers" role="radiogroup" aria-label="Call type">
        {offers.map((o) => (
          <button type="button" key={o.type} role="radio" aria-checked={type === o.type} className={`bk-offer${type === o.type ? " on" : ""}`} onClick={() => pickType(o.type)}>
            {o.type === "Video" ? <Video size={18} /> : <PhoneCall size={18} />}
            <span><b>{o.type} call</b><small>{o.duration} min</small></span>
            <strong>{rupees(o.price)}</strong>
          </button>
        ))}
      </div>

      <h2 className="bk-step">2. Pick a time <small>· {timezone}</small></h2>
      {!firstOpen ? (
        <p className="bk-empty">No open times right now. Check back soon.</p>
      ) : (
        <>
          <div className="bk-days" role="radiogroup" aria-label="Day">
            {list.map((d) => (
              <button type="button" key={d.key} role="radio" aria-checked={date === d.key} disabled={!d.slots.length}
                className={`bk-day${date === d.key ? " on" : ""}`} onClick={() => { setDate(d.key); setMinute(null); }}>
                <small>{d.label}</small><b>{d.num}</b><small>{d.month}</small>
              </button>
            ))}
          </div>
          <div className="bk-times" role="radiogroup" aria-label="Time">
            {day?.slots.map((s) => (
              <button type="button" key={s.minute} role="radio" aria-checked={minute === s.minute}
                className={`bk-time${minute === s.minute ? " on" : ""}`} onClick={() => { setMinute(s.minute); setErrors((x) => ({ ...x, time: undefined })); }}>
                {s.label}
              </button>
            ))}
          </div>
          {errors.time && <p className="error">{errors.time}</p>}
        </>
      )}

      <h2 className="bk-step">3. Your details</h2>
      <div className="grid-2">
        <div>
          <label className="label" htmlFor="bk-name">Name</label>
          <input id="bk-name" className={`input${errors.name ? " has-error" : ""}`} autoComplete="name" maxLength={30} value={form.name} onChange={set("name")} />
          {errors.name && <p className="error">{errors.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="bk-email">Email</label>
          <input id="bk-email" type="email" className={`input${errors.email ? " has-error" : ""}`} autoComplete="email" value={form.email} onChange={set("email")} />
          {errors.email && <p className="error">{errors.email}</p>}
        </div>
      </div>
      <label className="label" htmlFor="bk-handle" style={{ marginTop: 16 }}>Instagram <span className="muted">(optional)</span></label>
      <input id="bk-handle" className={`input${errors.handle ? " has-error" : ""}`} placeholder="@yourhandle" maxLength={31} value={form.handle} onChange={set("handle")} />
      {errors.handle && <p className="error">{errors.handle}</p>}
      <label className="label" htmlFor="bk-msg" style={{ marginTop: 16 }}>What would you like to talk about?</label>
      <textarea id="bk-msg" className={`input textarea${errors.message ? " has-error" : ""}`} maxLength={500} rows={4} value={form.message} onChange={set("message")} />
      {errors.message ? <p className="error">{errors.message}</p> : <p className="hint">{form.message.length} / 500</p>}

      <button className="btn bk-submit btn-block" disabled={busy || !firstOpen}>
        {busy ? "Sending…" : `Request ${offer.type.toLowerCase()} call · ${rupees(offer.price)}`}
      </button>
      {errors.form && <p className="error" role="alert" style={{ textAlign: "center" }}>{errors.form}</p>}
      <p className="bk-note"><Clock /> You&apos;re only charged if {first} accepts. {day && minute != null && <><Calendar /> {day.label}, {day.month} {day.num} · {list && day.slots.find((s) => s.minute === minute)?.label}</>}</p>
    </form>
  );
}
