"use client";
import { useEffect, useState } from "react";
import { cleanUsername, usernameRule, USERNAME_MAX } from "@/services/username";
// Usuario con reglas locales al instante y comprobación de disponibilidad en la base (400 ms).
export default function UsernameField({ value, onChange, onStatus, current, label = "Nombre de usuario" }:
  { value: string; onChange: (v: string) => void; onStatus: (ok: boolean) => void; current?: string; label?: string }) {
  const [hint, setHint] = useState<{ ok: boolean | null; text: string }>({ ok: null, text: "" });
  useEffect(() => {
    if (!value || value === current) { setHint({ ok: null, text: "" }); onStatus(false); return; }
    const rule = usernameRule(value);
    if (rule) { setHint({ ok: false, text: rule }); onStatus(false); return; }
    setHint({ ok: null, text: "Comprobando…" }); onStatus(false);
    const t = setTimeout(() => {
      fetch("/api/username?u=" + encodeURIComponent(value)).then((r) => r.json())
        .then((j) => { setHint({ ok: j.available, text: j.available ? "Disponible" : j.reason }); onStatus(!!j.available); })
        .catch(() => setHint({ ok: null, text: "No pudimos comprobarlo." }));
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, current]);
  return (
    <label className="fld">{label}
      <span className="pre-in"><span aria-hidden>@</span><input value={value} onChange={(e) => onChange(cleanUsername(e.target.value))} autoComplete="username" maxLength={USERNAME_MAX} required spellCheck={false} /><span className="cnt" aria-hidden>{value.length}/{USERNAME_MAX}</span></span>
      <span className={"hint" + (hint.ok === true ? " ok" : hint.ok === false ? " bad" : "")} aria-live="polite">{hint.text || "Minúsculas, números y guion bajo. Tu enlace será edenia/user/@" + (value || "usuario")}</span>
    </label>
  );
}
