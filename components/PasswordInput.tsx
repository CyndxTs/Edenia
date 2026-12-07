"use client";
import { useState } from "react";
import Icon from "./Icon";
export default function PasswordInput({ value, onChange, autoComplete, label = "Contraseña", hint }:
  { value: string; onChange: (v: string) => void; autoComplete: string; label?: string; hint?: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="fld">{label}
      <span className="pw-in">
        <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} minLength={8} required />
        <button type="button" className="pw-eye" onClick={() => setShow(!show)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}><Icon n={show ? "eyeOff" : "eye"} /></button>
      </span>
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}
