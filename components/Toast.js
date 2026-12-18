"use client";
import { useEffect } from "react";
import { Check } from "./Icons";

// Bottom-center status nudge (e.g. "Availability saved", "Request declined").
export default function Toast({ message, tone = "success", onDone, duration = 3500, action }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onDone?.(), duration);
    return () => clearTimeout(t);
  }, [message, duration, onDone]);

  if (!message) return null;
  return (
    <div className={`toast toast-${tone}`} role="status">
      {tone === "success" && <Check />}
      <span>{message}</span>
      {action && <button type="button" className="toast-action" onClick={action.onClick}>{action.label}</button>}
    </div>
  );
}
