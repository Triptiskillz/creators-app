"use client";
import { useState } from "react";
import Modal from "@/components/Modal";
import { Wallet } from "@/components/Icons";
import { DECLINE_REASONS, rupees } from "@/lib/bookings";

const MAX = 300;

// C36 — Calls: Decline · Fan (Modal)
export default function DeclineModal({ request, onClose, onConfirm }) {
  const [reason, setReason] = useState(DECLINE_REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);

  if (!request) return null;
  const first = request.first;

  return (
    <Modal open onClose={onClose} width={560} showClose labelledBy="decline-title">
      <h2 className="modal-title" id="decline-title">Decline {first}&apos;s request?</h2>
      <p className="modal-sub">{request.date} · {request.start} · {request.type} · {request.duration} min · {rupees(request.price)}</p>

      <p className="label" style={{ marginTop: 20 }}>Reason</p>
      <div className="chips" role="radiogroup" aria-label="Reason">
        {DECLINE_REASONS.map((r) => (
          <button type="button" key={r} role="radio" aria-checked={reason === r}
            className={`chip-btn${reason === r ? " on" : ""}`} onClick={() => setReason(r)}>{r}</button>
        ))}
      </div>

      <label className="label" htmlFor="decline-msg" style={{ marginTop: 20, marginBottom: 2 }}>
        Message for {first} <span className="muted" style={{ fontWeight: 400 }}>(optional)</span>
      </label>
      <p className="muted small" style={{ marginBottom: 8 }}>{first} will see this. A short note on why helps.</p>
      <div className="textarea-wrap">
        <textarea id="decline-msg" className="input textarea" maxLength={MAX} value={message} onChange={(e) => setMessage(e.target.value)}
          placeholder={`e.g. "So sorry ${first}, I'm travelling that day — would love to chat another time!"`} />
        <span className="count">{message.length} / {MAX}</span>
      </div>

      <label className="check-row">
        <input type="checkbox" className="cbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
        <span>
          <b>Send my booking link so {first} can pick another time</b>
          <small>They&apos;ll see your open times for the next 30 days.</small>
        </span>
      </label>

      <p className="soft-box"><Wallet /> {first} gets {rupees(request.price)} back automatically. The slot opens up for others.</p>

      <div className="modal-actions end">
        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-danger" onClick={() => onConfirm({ reason, message, sendLink })}>Decline request</button>
      </div>
    </Modal>
  );
}
