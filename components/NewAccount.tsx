"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";
import UsernameField from "./UsernameField";

// Alta desde un enlace de invitación o desde Google: el correo ya está validado, solo falta el usuario.
export default function NewAccount({ mode, email, token }: { mode: "invite" | "google"; email: string | null; token?: string }) {
  const [u, setU] = useState(""), [ok, setOk] = useState(false), [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  if (!email) return (
    <main className="narrow center-page newacc">
      <div className="panel">
        <h1>La invitación ya no sirve</h1>
        <p className="sub">Venció o ya se usó para crear una cuenta. Pídele a quien te invitó que te envíe una nueva.</p>
        <a className="btn" href="/">Ir al inicio</a>
      </div>
    </main>
  );
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    const r = await fetch(mode === "invite" ? "/api/invitations/accept" : "/api/account/complete", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, username: u, terms }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (!r?.ok) { setBusy(false); return setMsg(j?.error ?? "No se pudo crear tu cuenta."); }
    location.href = "/continuar";
  }
  async function cancel() {
    if (mode === "google") { await fetch("/api/account/incomplete", { method: "DELETE" }).catch(() => {}); await authClient.signOut().catch(() => {}); }
    location.href = "/";
  }
  return (
    <main className="narrow center-page newacc">
      <form className="panel mform" onSubmit={submit}>
        <header className="mhead"><Logo size={44} /><h1>Crea tu cuenta</h1><p>Solo falta elegir tu nombre de usuario.</p></header>
        <label className="fld">Correo<input value={email} readOnly aria-readonly /><span className="hint ok">{mode === "invite" ? "Validado por tu invitación" : "Validado por Google"}</span></label>
        <UsernameField value={u} onChange={setU} onStatus={setOk} />
        <label className="chk"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          <span>Acepto los <a href="/terminos" target="_blank">Términos y condiciones</a> y la <a href="/privacidad" target="_blank">Política de privacidad</a>.</span></label>
        {msg && <p role="alert" className="note bad">{msg}</p>}
        <button className="btn lg" disabled={busy || !ok || !terms}>{busy ? "Creando tu cuenta…" : "Crear cuenta"}</button>
        <button type="button" className="link center" onClick={cancel}>Cancelar</button>
      </form>
    </main>
  );
}
