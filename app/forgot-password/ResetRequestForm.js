"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import BackButton from "@/components/BackButton";
import EmailChip from "@/components/EmailChip";
import { isValidEmail } from "@/lib/mock";

// 3b-recovery-1 — Reset Password (Request) — ACC-006
// From the password screen the email is already known, so (as in Figma) it shows
// as a chip with "Edit". Opened directly without an email, it asks for one.
export default function ResetRequestForm({ initialEmail }) {
  const router = useRouter();
  const known = isValidEmail(initialEmail);
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) return setError("Please enter a valid email address.");
    router.push(`/forgot-password/sent?email=${encodeURIComponent(email.trim())}`);
  };

  return (
    <AuthShell>
      <BackButton />
      {known && <EmailChip email={initialEmail} />}
      <h1 className="auth-h">Reset your password</h1>
      <p className="auth-p">{known ? "We'll send a reset link to the email above." : "Enter your email and we'll send you a link to reset your password."}</p>
      <form onSubmit={submit} noValidate>
        {!known && (
          <>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" className={`input${error ? " has-error" : ""}`} type="email" placeholder="you@email.com"
              value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} />
            {error && <p className="error">{error}</p>}
          </>
        )}
        <button className="btn btn-primary btn-block" style={{ marginTop: known ? 0 : 24 }} disabled={!email.trim()}>Send Reset Link</button>
      </form>
      <p className="auth-foot">Remembered it? <Link href={`/log-in${known ? `?email=${encodeURIComponent(initialEmail)}` : ""}`}>Back to log in</Link></p>
    </AuthShell>
  );
}
