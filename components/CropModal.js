"use client";
import { useEffect, useRef, useState } from "react";
import { Image, Warning } from "./Icons";

const VIEW = 376;   // crop area size (px), as in the Figma frame
const CIRCLE = 280; // circle diameter
const OUT = 400;    // saved avatar size (px)

// 3f — Crop Photo (After Upload) and Crop Photo (Upload Failed)
// status: "crop" | "uploading" | "failed"
export default function CropModal({ src, status, onCancel, onSave, onRetry }) {
  const imgRef = useRef(null);
  const [nat, setNat] = useState(null);       // natural image size
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef(null);

  useEffect(() => { setZoom(1); setPos({ x: 0, y: 0 }); }, [src]);

  // Image covers the crop area at zoom 1
  const base = nat ? Math.max(VIEW / nat.w, VIEW / nat.h) : 1;
  const scale = base * zoom;
  const w = nat ? nat.w * scale : VIEW, h = nat ? nat.h * scale : VIEW;

  // Keep the circle covered by the image
  const clamp = (p) => {
    const mx = Math.max(0, (w - CIRCLE) / 2), my = Math.max(0, (h - CIRCLE) / 2);
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) };
  };
  useEffect(() => setPos((p) => clamp(p)), [zoom, nat]); // eslint-disable-line react-hooks/exhaustive-deps

  const onDown = (e) => {
    drag.current = { sx: e.clientX, sy: e.clientY, ...pos };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const d = drag.current;
    setPos(clamp({ x: d.x + e.clientX - d.sx, y: d.y + e.clientY - d.sy }));
  };

  const save = () => {
    const img = imgRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = OUT; canvas.height = OUT;
    const ctx = canvas.getContext("2d");
    // Circle's top-left in image pixels
    const sx = (w / 2 - pos.x - CIRCLE / 2) / scale;
    const sy = (h / 2 - pos.y - CIRCLE / 2) / scale;
    const size = CIRCLE / scale;
    ctx.drawImage(img, sx, sy, size, size, 0, 0, OUT, OUT);
    onSave(canvas.toDataURL("image/jpeg", 0.9));
  };

  const failed = status === "failed";

  return (
    <div className="modal-backdrop light">
      <div className="modal crop-modal" role="dialog" aria-modal="true" aria-labelledby="crop-title">
        <h2 className="crop-title" id="crop-title">{failed ? "Upload failed" : "Crop your photo"}</h2>
        <p className="crop-sub">{failed ? "Check your connection and try again." : "For best results, use a PNG or JPG image at least 300 × 300px."}</p>

        {failed ? (
          <div className="crop-area failed">
            <span className="fail-icon"><Warning size={22} /></span>
            <span>Upload failed</span>
          </div>
        ) : (
          <>
            <div className="crop-area" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (drag.current = null)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={imgRef} src={src} alt="" draggable={false}
                onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                style={{ width: w, height: h, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }} />
              <span className="crop-circle" style={{ width: CIRCLE, height: CIRCLE }} />
            </div>
            <div className="zoom">
              <Image size={14} />
              <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom" />
              <Image size={18} />
            </div>
          </>
        )}

        <div className="crop-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          {failed
            ? <button type="button" className="btn btn-primary btn-lg" onClick={onRetry}>Try Again</button>
            : <button type="button" className="btn btn-primary btn-lg" onClick={save} disabled={!nat || status === "uploading"}>{status === "uploading" ? "Saving…" : "Save Photo"}</button>}
        </div>
      </div>
    </div>
  );
}
