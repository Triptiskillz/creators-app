"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import BackButton from "@/components/BackButton";
import EmailChip from "@/components/EmailChip";
import PasswordInput from "@/components/PasswordInput";
import { isStrongPassword } from "@/lib/mock";
import { api } from "@/lib/api";

// 3c — Continue with Email (New Account)
export default function CreatePasswordForm({ email }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    // Error state: "3c — Error (Weak Password)"
    if (!isStrongPassword(password)) return setError("Password is too weak. Use 8+ characters with letters, numbers & symbols.");
    setBusy(true);
    // Saves the new account to data/users.json and logs in
    const { ok, data } = await api("/api/auth/signup", { body: { email, password } });
    if (!ok) {
      setBusy(false);
      return setError(data.error === "exists" ? "exists" : data.error || "Something went wrong. Please try again.");
    }
    router.push("/onboarding/profile");
  };

  return (
    <AuthShell>
      <BackButton />
      <EmailChip email={email} />
      <h1 className="auth-h">Create a password</h1>
      <p className="auth-p">You&apos;re creating a new Creators.app account.</p>
      <form onSubmit={submit}>
        <PasswordInput value={password} onChange={(v) => { setPassword(v); setError(""); }} placeholder="Create a password" error={!!error} autoComplete="new-password" />
        {error === "exists"
          ? <p className="error">An account with this email already exists. <Link href={`/log-in?email=${encodeURIComponent(email)}`} className="link-inline">Log in</Link></p>
          : error ? <p className="error">{error}</p> : <p className="hint">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
        <button className="btn btn-primary btn-block" style={{ marginTop: 24 }} disabled={!password || busy}>{busy ? "Creating account…" : "Create Account"}</button>
      </form>
      <p className="auth-foot">Already have an account? <Link href={`/log-in?email=${encodeURIComponent(email)}`}>Log in</Link></p>
    </AuthShell>
  );
}
