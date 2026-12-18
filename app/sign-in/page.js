"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { Apple, Google, Mail, Phone } from "@/components/Icons";
import { isValidEmail } from "@/lib/mock";
import { api } from "@/lib/api";
import { checkPhone, cleanPhoneInput } from "@/lib/phone";

// 3a — Sign In or Sign Up (Creator) — ACC-001 / ACC-001a (phone)
export default function SignIn() {
  const router = useRouter();
  const [mode, setMode] = useState("email"); // "email" | "phone"
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (mode === "email") {
      if (!isValidEmail(email)) return setError("Please enter a valid email address.");
      setBusy(true);
      // Looks the email up in data/users.json: known → password, new → create account
      const { ok, data } = await api("/api/auth/check", { body: { email } });
      if (!ok) { setBusy(false); return setError(data.error || "Something went wrong. Please try again."); }
      const q = `?email=${encodeURIComponent(email.trim().toLowerCase())}`;
      router.push(data.exists ? `/sign-in/password${q}` : `/sign-up/password${q}`);
    } else {
      const res = checkPhone(phone);
      if (!res.ok) return setError(res.error);
      setPhone(res.number);
      router.push(`/verify?phone=${encodeURIComponent(res.number)}`);
    }
  };

  const switchMode = () => { setMode(mode === "email" ? "phone" : "email"); setError(""); };
  const value = mode === "email" ? email : phone;

  return (
    <AuthShell>
      <div className="auth-logo" />
      <h1 className="auth-title">Welcome to Creators.app</h1>
      <p className="auth-sub">Please sign in or sign up below.</p>

      <form onSubmit={submit} noValidate>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="label" style={{ margin: 0 }}>{mode === "email" ? "Email" : "Mobile number"}</span>
          <button type="button" className="link-btn switch-link" onClick={switchMode} style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {mode === "email" ? <><Phone /> Use Mobile Number</> : <><Mail /> Use Email</>}
          </button>
        </div>
        <input
          className={`input${error ? " has-error" : ""}`}
          type={mode === "email" ? "email" : "tel"}
          placeholder={mode === "email" ? "you@email.com" : "+91 00000 00000"}
          value={value}
          onChange={(e) => {
            if (mode === "email") setEmail(e.target.value);
            else setPhone(cleanPhoneInput(e.target.value));
            setError("");
          }}
          onBlur={() => {
            // Check once the person leaves the field, not on every keystroke
            if (mode === "phone" && phone.trim()) {
              const res = checkPhone(phone);
              if (res.ok) setPhone(res.number); else setError(res.error);
            }
          }}
          inputMode={mode === "phone" ? "tel" : "email"}
          autoComplete={mode === "phone" ? "tel" : "email"}
          aria-invalid={!!error}
          autoFocus
        />
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary btn-block" style={{ marginTop: 24 }} disabled={!value.trim() || busy}>
          {busy ? "Checking…" : mode === "email" ? "Continue with Email" : "Send Code"}
        </button>
      </form>

      {mode === "email" && (
        <>
          <div className="divider" />
          <div className="stack" style={{ "--gap": "10px" }}>
            <button className="btn btn-outline btn-block"><Google /> Sign in with Google</button>
            <button className="btn btn-outline btn-block" style={{ marginTop: 12 }}><Apple /> Sign in with Apple</button>
          </div>
        </>
      )}
      <p className="auth-foot">Already have an account? <Link href="/log-in">Log in</Link></p>
    </AuthShell>
  );
}
