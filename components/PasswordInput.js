"use client";
import { useState } from "react";
import { Eye, EyeOff } from "./Icons";

export default function PasswordInput({ value, onChange, placeholder, error, id, autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <input
        className={`input${error ? " has-error" : ""}`}
        id={id}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ paddingRight: 40 }}
      />
      <button type="button" className="input-icon" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
        {show ? <EyeOff /> : <Eye />}
      </button>
    </div>
  );
}
