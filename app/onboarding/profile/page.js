"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import CropModal from "@/components/CropModal";
import { User } from "@/components/Icons";
import { shouldFailUpload } from "@/lib/mock";
import { nameError, usernameError } from "@/lib/validate";
import { api } from "@/lib/api";
import { setMe, useMe } from "@/lib/useMe";

const MAX_MB = 5;

// Rules for each field (shared with the API). Returns an error message, or undefined when valid.
const RULES = {
  avatar: (v) => (!v ? "Please add a profile photo." : undefined),
  first: (v) => nameError(v, "First name"),
  last: (v) => nameError(v, "Last name"),
  username: usernameError,
};

// 3f — Profile Completion (Creator): PRO-001 (empty) → crop → PRO-002 (photo added)
export default function ProfilePage() {
  const router = useRouter();
  const fileRef = useRef(null);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [errors, setErrors] = useState({});
  // Crop flow
  const [crop, setCrop] = useState(null); // { src, name, status, pending, failedOnce }

  // A user who already has a profile is editing it (sidebar → Edit profile): fill in what's saved.
  const { user } = useMe();
  const editing = !!user?.profile;
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    if (filled || !user?.profile) return;
    const p = user.profile;
    setFirst(p.first); setLast(p.last); setUsername(p.username); setAvatar(p.avatar || null);
    setFilled(true);
  }, [user, filled]);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!f) return;
    // Error state: "3f — Upload Error (Invalid File)"
    if (!/^image\/(png|jpe?g|webp)$/.test(f.type) || f.size > MAX_MB * 1024 * 1024) {
      setErrors((x) => ({ ...x, avatar: `Please upload a JPG or PNG image under ${MAX_MB} MB.` }));
      return;
    }
    setErrors((x) => ({ ...x, avatar: undefined }));
    setCrop({ src: URL.createObjectURL(f), name: f.name, status: "crop", failedOnce: false });
  };

  // Mock upload. A file named with "fail" fails once so the "Upload failed" state can be seen.
  const upload = (dataUrl) => {
    const c = { ...crop, pending: dataUrl };
    setCrop({ ...c, status: "uploading" });
    setTimeout(() => {
      if (shouldFailUpload(c.name) && !c.failedOnce) {
        setCrop({ ...c, status: "failed", failedOnce: true });
        return;
      }
      setAvatar(dataUrl);
      setErrors((x) => ({ ...x, avatar: undefined }));
      URL.revokeObjectURL(c.src);
      setCrop(null);
    }, 900);
  };

  const cleanUsername = (v) => v.toLowerCase().replace(/[^a-z0-9._]/g, "");

  const values = { avatar, first, last, username };
  // Check one field when the person leaves it
  const check = async (field) => {
    const err = RULES[field](values[field]);
    setErrors((x) => ({ ...x, [field]: err }));
    // Error state: "3f — Error (Username Taken)" — checked against data/users.json
    if (field === "username" && !err) {
      const { data } = await api(`/api/profile?username=${encodeURIComponent(username)}`, { method: "GET" });
      if (data.available === false) setErrors((x) => ({ ...x, username: "This username is already taken." }));
    }
  };
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const edit = (field, setter) => (e) => {
    setter(field === "username" ? cleanUsername(e.target.value) : e.target.value);
    if (errors[field]) setErrors((x) => ({ ...x, [field]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    const next = Object.fromEntries(Object.keys(RULES).map((k) => [k, RULES[k](values[k])]));
    setErrors(next);
    const firstBad = Object.keys(RULES).find((k) => next[k]);
    if (firstBad) {
      if (firstBad === "avatar") document.querySelector(".avatar-upload")?.focus();
      else document.getElementById(firstBad)?.focus();
      return;
    }
    setBusy(true);
    const { ok, data } = await api("/api/profile", { body: { first, last, username, avatar } });
    if (!ok) {
      setBusy(false);
      if (data.errors) {
        setErrors(data.errors);
        const bad = Object.keys(RULES).find((k) => data.errors[k]);
        if (bad && bad !== "avatar") document.getElementById(bad)?.focus();
      } else setFormError(data.error || "Something went wrong. Please try again.");
      return;
    }
    setMe(data.user); // sidebar shows the new name/photo straight away
    router.push(editing ? "/bookings" : "/onboarding/website");
  };


  return (
    <AuthShell narrow>
      <h1 className="auth-title" style={{ fontSize: 26, fontWeight: 700, marginTop: 8 }}>{editing ? "Edit your profile" : "Complete your profile"}</h1>
      <p className="auth-sub" style={{ marginTop: 12 }}>This is how fans will see you.</p>

      <form onSubmit={submit} noValidate>
        <button type="button" className={`avatar-upload${avatar ? " has-photo" : ""}${errors.avatar ? " has-error" : ""}`} onClick={() => fileRef.current?.click()}
          aria-label={avatar ? "Replace profile photo" : "Upload profile photo (required)"} aria-invalid={!!errors.avatar}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {avatar ? <img src={avatar} alt="" /> : <User />}
          {!avatar && <span className="avatar-plus">+</span>}
        </button>
        {avatar && (
          <button type="button" className="replace-link" onClick={() => fileRef.current?.click()}>Replace Photo</button>
        )}
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onFile} />
        {errors.avatar && <p className="error" role="alert" style={{ textAlign: "center", marginTop: -8, marginBottom: 12 }}>{errors.avatar}</p>}

        <div className="grid-2">
          <div>
            <label className="label light" htmlFor="first">First Name</label>
            <input id="first" className={`input lg${errors.first ? " has-error" : ""}`} placeholder="First name" autoComplete="given-name" maxLength={30}
              value={first} onChange={edit("first", setFirst)} onBlur={() => first && check("first")} aria-invalid={!!errors.first} />
            {errors.first && <p className="error">{errors.first}</p>}
          </div>
          <div>
            <label className="label light" htmlFor="last">Last Name</label>
            <input id="last" className={`input lg${errors.last ? " has-error" : ""}`} placeholder="Last name" autoComplete="family-name" maxLength={30}
              value={last} onChange={edit("last", setLast)} onBlur={() => last && check("last")} aria-invalid={!!errors.last} />
            {errors.last && <p className="error">{errors.last}</p>}
          </div>
        </div>

        <div style={{ marginTop: 22 }}>
          <label className="label light" htmlFor="username">Username</label>
          <input id="username" className={`input lg${errors.username ? " has-error" : ""}`} placeholder="Choose a username"
            maxLength={20} autoComplete="username" aria-invalid={!!errors.username}
            value={username} onChange={edit("username", setUsername)} onBlur={() => username && check("username")} />
          {errors.username
            ? <p className="error">{errors.username}</p>
            : <p className="hint" style={{ textAlign: "center", marginTop: 14 }}>creators.app/{username || "username"}</p>}
        </div>

        <button className="btn btn-brand btn-block btn-lg" style={{ marginTop: 22 }} disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Continue"}</button>
        {formError && <p className="error" role="alert" style={{ textAlign: "center" }}>{formError}</p>}
      </form>

      {crop && (
        <CropModal src={crop.src} status={crop.status}
          onCancel={() => { URL.revokeObjectURL(crop.src); setCrop(null); }}
          onSave={upload}
          onRetry={() => upload(crop.pending)} />
      )}
    </AuthShell>
  );
}
