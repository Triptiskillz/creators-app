"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import BackButton from "@/components/BackButton";
import EmailChip from "@/components/EmailChip";
import PasswordInput from "@/components/PasswordInput";
import { api } from "@/lib/api";
import { afterLogin } from "@/lib/afterLogin";

// 3b — Continue with Email (Existing Account)
export default function PasswordForm({ email }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { ok, data } = await api("/api/auth/login", { body: { email, password } });
    if (!ok) {
      setBusy(false);
      // Error state: "3b — Error (Incorrect Password)"
      return setError(data.error === "noaccount" ? "No account with this email." : data.error || "Something went wrong. Please try again.");
    }
    afterLogin(data, router);
  };

  return (
    <AuthShell>
      <BackButton />
      <EmailChip email={email} />
      <h1 className="auth-h">Enter your password</h1>
      <p className="auth-p">Welcome back! Enter your password to continue.</p>
      <form onSubmit={submit}>
        <PasswordInput value={password} onChange={(v) => { setPassword(v); setError(""); }} placeholder="Enter your password" error={error} />
        {error && <p className="error">{error}</p>}
        <div style={{ textAlign: "right", marginTop: 12 }}>
          <Link href={`/forgot-password?email=${encodeURIComponent(email)}`} className="link-btn">Forgot password?</Link>
        </div>
        <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} disabled={!password || busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
    </AuthShell>
  );
}
