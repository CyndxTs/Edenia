"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import UsernameField from "./UsernameField";
import PasswordInput from "./PasswordInput";
import ConfirmDialog, { type Ask } from "./ConfirmDialog";

type Props = { email: string; name: string; username: string; admin: boolean; hasPassword: boolean; google: boolean; profile: { active: boolean; published: boolean } | null };
type Msg = { text: string; bad?: boolean } | null;
const Note = ({ m }: { m: Msg }) => (m ? <p role={m.bad ? "alert" : "status"} className={"note" + (m.bad ? " bad" : "")}>{m.text}</p> : null);

export default function AccountPanel(p: Props) {
  const [name, setName] = useState(p.name), [nameMsg, setNameMsg] = useState<Msg>(null);
  const [un, setUn] = useState(p.username), [unOk, setUnOk] = useState(false), [unMsg, setUnMsg] = useState<Msg>(null);
  const [pwStep, setPwStep] = useState<"idle" | "code">("idle"), [code, setCode] = useState(""), [pw, setPw] = useState(""), [pwMsg, setPwMsg] = useState<Msg>(null);
  const [hasPw, setHasPw] = useState(p.hasPassword);
  const [active, setActive] = useState(p.profile?.active ?? true), [stMsg, setStMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState("");
  const [ask, setAsk] = useState<Ask>(null);

  async function saveName(e: React.FormEvent) {
    e.preventDefault(); setBusy("name");
    const r = await authClient.updateUser({ name: name.trim() });
    setBusy(""); setNameMsg(r.error ? { text: r.error.message || "No se pudo guardar.", bad: true } : { text: "Nombre actualizado." });
  }
  async function saveUsername(e: React.FormEvent) {
    e.preventDefault(); setBusy("un");
    const r = await fetch("/api/account/username", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: un }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy("");
    if (!r?.ok) return setUnMsg({ text: j?.error ?? "No se pudo cambiar el usuario.", bad: true });
    setUnMsg({ text: `Listo. Tu enlace ahora es edenia/@${j.username} y el anterior redirige aquí.` }); setUnOk(false);
  }
  async function sendCode() {
    setBusy("pw"); setPwMsg(null);
    const r = await authClient.emailOtp.sendVerificationOtp({ email: p.email, type: "forget-password" });
    setBusy("");
    if (r.error) return setPwMsg({ text: r.error.message || "No se pudo enviar el código.", bad: true });
    setPwStep("code"); setPwMsg({ text: `Enviamos un código de 6 dígitos a ${p.email}.` });
  }
  async function resetPw(e: React.FormEvent) {
    e.preventDefault(); setBusy("pw");
    const r = await authClient.emailOtp.resetPassword({ email: p.email, otp: code, password: pw });
    setBusy("");
    if (r.error) return setPwMsg({ text: r.error.message || "El código no es correcto o ya venció.", bad: true });
    setPwStep("idle"); setCode(""); setPw(""); setPwMsg({ text: "Contraseña actualizada." });
  }
  async function createPw(e: React.FormEvent) {
    e.preventDefault(); setBusy("pw");
    const r = await fetch("/api/account/password", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy("");
    if (!r?.ok) return setPwMsg({ text: j?.error ?? "No se pudo crear la contraseña.", bad: true });
    setHasPw(true); setPw(""); setPwMsg({ text: "Contraseña creada. Ya puedes ingresar con tu correo o usuario." });
  }
  async function setStatus(next: boolean) {
    setBusy("st");
    const r = await fetch("/api/account/status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ active: next }) }).catch(() => null);
    setBusy("");
    if (!r?.ok) return setStMsg({ text: "No se pudo actualizar la cuenta.", bad: true });
    setActive(next);
    setStMsg({ text: next ? "Cuenta reactivada. Publica tu perfil cuando quieras volver a aparecer." : "Cuenta deshabilitada. Tu portafolio ya no es visible." });
  }

  return (
    <div className="acct-grid">
      <section className="panel">
        <h2>Datos de la cuenta</h2>
        <p className="sub">Son privados y no dependen de lo que muestras en tu portafolio.</p>
        <form onSubmit={saveName} className="pform">
          <label className="fld">Nombre<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required autoComplete="name" /></label>
          <Note m={nameMsg} />
          <button className="btn" disabled={busy === "name" || !name.trim() || name === p.name}>{busy === "name" ? "Guardando…" : "Guardar nombre"}</button>
        </form>
        <div className="fld">Correo<p className="ro">{p.email}{p.google && <span className="tag soft">Google</span>}</p></div>
      </section>

      {!p.admin && (
        <section className="panel">
          <h2>Nombre de usuario</h2>
          <p className="sub">Es tu enlace público. Si lo cambias, el enlace anterior redirige al nuevo.</p>
          <form onSubmit={saveUsername} className="pform">
            <UsernameField value={un} current={p.username} onChange={setUn} onStatus={setUnOk} />
            <Note m={unMsg} />
            <button className="btn" disabled={busy === "un" || !unOk}>{busy === "un" ? "Cambiando…" : "Cambiar usuario"}</button>
          </form>
        </section>
      )}

      <section className="panel">
        <h2>Contraseña</h2>
        {hasPw ? (
          pwStep === "idle" ? <>
            <p className="sub">Para cambiarla te enviaremos un código a tu correo.</p>
            <Note m={pwMsg} />
            <button className="ghost" disabled={busy === "pw"} onClick={sendCode}>{busy === "pw" ? "Enviando…" : "Enviar código"}</button>
          </> : (
            <form onSubmit={resetPw} className="pform">
              <Note m={pwMsg} />
              <label className="fld">Código<input className="code sm" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} required /></label>
              <PasswordInput label="Nueva contraseña" value={pw} onChange={setPw} autoComplete="new-password" hint="Mínimo 8 caracteres." />
              <div className="row-end">
                <button type="button" className="ghost" onClick={() => { setPwStep("idle"); setPwMsg(null); }}>Cancelar</button>
                <button className="btn" disabled={busy === "pw" || code.length !== 6 || pw.length < 8}>{busy === "pw" ? "Guardando…" : "Cambiar contraseña"}</button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={createPw} className="pform">
            <p className="sub">Entras con Google. Crea una contraseña si también quieres ingresar con tu correo o usuario.</p>
            <PasswordInput label="Nueva contraseña" value={pw} onChange={setPw} autoComplete="new-password" hint="Mínimo 8 caracteres." />
            <Note m={pwMsg} />
            <button className="btn" disabled={busy === "pw" || pw.length < 8}>{busy === "pw" ? "Creando…" : "Crear contraseña"}</button>
          </form>
        )}
      </section>

      {p.profile && (
        <section className={"panel" + (active ? " danger-zone" : "")}>
          <h2>{active ? "Deshabilitar cuenta" : "Cuenta deshabilitada"}</h2>
          <p className="sub">{active
            ? "Tu portafolio dejará de ser visible y saldrá del buscador. Tus datos se conservan y puedes reactivarla cuando quieras."
            : "Tu portafolio no es visible. Al reactivarla, vuelve como borrador hasta que lo publiques."}</p>
          <Note m={stMsg} />
          {active
            ? <button className="danger" disabled={busy === "st"} onClick={() => setAsk({ title: "¿Deshabilitar tu cuenta?", text: "Tu portafolio dejará de ser público de inmediato.", yes: "Deshabilitar", onYes: () => setStatus(false) })}>Deshabilitar cuenta</button>
            : <button className="btn" disabled={busy === "st"} onClick={() => setStatus(true)}>Reactivar cuenta</button>}
        </section>
      )}
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
    </div>
  );
}
