"use client";
import { useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import BackButton from "@/components/BackButton";
import EmailChip from "@/components/EmailChip";

export default function CheckInbox({ email }) {
  const [resent, setResent] = useState(false);
  return (
    <AuthShell>
      <BackButton />
      <EmailChip email={email} />
      <h1 className="auth-h">Check your inbox</h1>
      <p className="auth-p">We&apos;ve sent a password reset link to {email}.</p>
      <Link href={`/log-in?email=${encodeURIComponent(email)}`} className="btn btn-primary btn-block">Back to Log In</Link>
      <p className="resend left">
        Didn&apos;t get it?{" "}
        <button type="button" className="link-btn" disabled={resent} onClick={() => setResent(true)}>
          {resent ? "Link sent again" : "Resend link"}
        </button>
      </p>
    </AuthShell>
  );
}
