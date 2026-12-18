"use client";
import { useEffect } from "react";
import { X } from "./Icons";

// Dimmed overlay + centered white card. Closes on Escape and backdrop click.
export default function Modal({ open, onClose, width = 560, children, labelledBy, showClose = false, className = "" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy} style={{ maxWidth: width }}>
        {showClose && (
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        )}
        {children}
      </div>
    </div>
  );
}
