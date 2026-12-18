"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import BackButton from "@/components/BackButton";
import { api } from "@/lib/api";
import { afterLogin } from "@/lib/afterLogin";

const LENGTH = 6;
const RESEND_SECONDS = 30;

export default function OtpForm({ phone }) {
  const router = useRouter();
  const [digits, setDigits] = useState(Array(LENGTH).fill(""));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const refs = useRef([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const setDigit = (i, v) => {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    setError("");
    if (d && i < LENGTH - 1) refs.current[i + 1]?.focus();
  };

  const onKeyDown = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const onPaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LENGTH);
    if (!text) return;
    e.preventDefault();
    setDigits(text.split("").concat(Array(LENGTH).fill("")).slice(0, LENGTH));
    refs.current[Math.min(text.length, LENGTH - 1)]?.focus();
  };

  const code = digits.join("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { ok, data } = await api("/api/auth/phone", { body: { phone, code } });
    // Error state: "3e — Error (Incorrect Code)"
    if (!ok) { setBusy(false); return setError(data.error || "Something went wrong. Please try again."); }
    // Returning creators (profile done) go to their dashboard; new ones finish their profile
    afterLogin(data, router);
  };

  const resend = () => {
    setSeconds(RESEND_SECONDS);
    setDigits(Array(LENGTH).fill(""));
    setError("");
  };

  return (
    <AuthShell>
      <BackButton />
      <h1 className="auth-h">Enter verification code</h1>
      <p className="auth-p">We sent a 6-digit code to {phone}.</p>
      <form onSubmit={submit}>
        <div className={`otp${error ? " has-error" : ""}`} onPaste={onPaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              aria-label={`Digit ${i + 1}`}
              autoFocus={i === 0}
            />
          ))}
        </div>
        {error && <p className="error" style={{ textAlign: "center" }}>{error}</p>}
        <p className="resend">
          Didn&apos;t get a code?{" "}
          <button type="button" className="link-btn" disabled={seconds > 0} onClick={resend}>
            {seconds > 0 ? `Resend in 00:${String(seconds).padStart(2, "0")}` : "Resend code"}
          </button>
        </p>
        <button className="btn btn-primary btn-block" style={{ marginTop: 24 }} disabled={code.length < LENGTH || busy}>{busy ? "Verifying…" : "Verify"}</button>
      </form>
    </AuthShell>
  );
}
