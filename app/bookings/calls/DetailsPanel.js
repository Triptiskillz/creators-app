"use client";
import { useEffect } from "react";
import { Calendar, Clock, PhoneCall, Video, Wallet, X } from "@/components/Icons";
import { rupees } from "@/lib/bookings";

// C23 — Calls: View details · Fan request (Side panel)
export default function DetailsPanel({ item, kind, onClose, onAccept, onDecline }) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;
  const isRequest = kind === "request";
  const first = item.name.split(" ")[0];
  const TypeIcon = item.type === "Video" ? Video : PhoneCall;
  const when = item.today ? "Today"
    : item.date || (item.startsAt ? new Date(item.startsAt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
    : `${item.day.label[0]}${item.day.label.slice(1).toLowerCase()}, Oct ${item.day.num}`);

  return (
    <div className="panel-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title">
        <button type="button" className="panel-close" onClick={onClose} aria-label="Close"><X size={18} /></button>

        <div className="panel-who">
          <span className="panel-avatar">{item.name[0]}</span>
          <div>
            <h2 id="panel-title">{item.name}</h2>
            <p>{item.handle || "Fan"}{item.since ? ` · Fan since ${item.since}` : ""}</p>
            <div className="panel-chips">
              {item.note && <span className="chip">{item.note}</span>}
              {isRequest && <span className="respond"><Clock /> Respond in {item.respondIn}</span>}
            </div>
          </div>
        </div>

        <div className="panel-rows">
          <div className="panel-row">
            <span className="panel-ico"><TypeIcon /></span>
            <div><small>Call</small><b>{item.type} call · {item.duration} min</b></div>
          </div>
          <div className="panel-row">
            <span className="panel-ico"><Calendar /></span>
            <div>
              <small>When</small><b>{when} · {item.time} IST</b>
              {item.conflict && <p>{item.conflict.replace(" · ", " — ")}</p>}
            </div>
          </div>
          <div className="panel-row">
            <span className="panel-ico"><Wallet /></span>
            <div>
              <small>Payment</small><b>{rupees(item.price)} paid</b>
              <p>{isRequest
                ? `Held safely until you accept. Refunded to ${first} automatically if you decline.`
                : `If you cancel, ${first} is refunded automatically.`}</p>
            </div>
          </div>
        </div>

        {item.message && (
          <div className="panel-msg">
            <small>Message from {first}</small>
            <p>&ldquo;{item.message}&rdquo;</p>
          </div>
        )}

        {isRequest && (
          <div className="panel-actions">
            <button className="btn btn-outline-danger" onClick={() => onDecline(item)}>Decline</button>
            <button className="btn btn-primary" onClick={() => onAccept(item)}>Accept</button>
          </div>
        )}
      </aside>
    </div>
  );
}
