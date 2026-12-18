"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import PasswordInput from "@/components/PasswordInput";
import { isValidEmail } from "@/lib/mock";
import { api } from "@/lib/api";
import { afterLogin } from "@/lib/afterLogin";

export default function LogInForm({ initialEmail }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const clean = email.trim().toLowerCase();
  const forgotHref = `/forgot-password${isValidEmail(email) ? `?email=${encodeURIComponent(clean)}` : ""}`;

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!clean) next.email = "Email is required.";
    else if (!isValidEmail(clean)) next.email = "Please enter a valid email address.";
    if (!password) next.password = "Password is required.";
    setErrors(next);
    if (next.email) return document.getElementById("email")?.focus();
    if (next.password) return document.getElementById("password")?.focus();

    setBusy(true);
    const { ok, data } = await api("/api/auth/login", { body: { email: clean, password } });
    if (!ok) {
      setBusy(false);
      const field = data.field === "email" ? "email" : "password";
      setErrors({ [field]: data.error || "Something went wrong. Please try again." });
      return document.getElementById(field)?.focus();
    }
    afterLogin(data, router);
  };

  return (
    <AuthShell>
      <div className="auth-logo" />
      <h1 className="auth-title">Log in to Creators.app</h1>
      <p className="auth-sub">Welcome back! Enter your details to continue.</p>

      <form onSubmit={submit} noValidate>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" className={`input${errors.email ? " has-error" : ""}`}
          placeholder="you@email.com" value={email} aria-invalid={!!errors.email}
          onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: undefined })); }} />
        {errors.email === "noaccount"
          ? <p className="error">No account with this email. <Link href={`/sign-in`} className="link-inline">Create one</Link></p>
          : errors.email && <p className="error">{errors.email}</p>}

        <div className="row-between" style={{ marginTop: 20, marginBottom: 14 }}>
          <label className="label" htmlFor="password" style={{ margin: 0 }}>Password</label>
          <Link href={forgotHref} className="link-btn switch-link">Forgot password?</Link>
        </div>
        <PasswordInput id="password" value={password} placeholder="Enter your password" error={errors.password}
          onChange={(v) => { setPassword(v); setErrors((x) => ({ ...x, password: undefined })); }} />
        {errors.password && <p className="error">{errors.password}</p>}

        <button className="btn btn-primary btn-block" style={{ marginTop: 24 }} disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="auth-foot">New to Creators.app? <Link href="/sign-in">Sign up</Link></p>
    </AuthShell>
  );
}
