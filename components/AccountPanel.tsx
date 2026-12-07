"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import Avatar from "./Avatar";
import Icon from "./Icon";
import PhotoModal from "./PhotoModal";
import UsernameField from "./UsernameField";
import PasswordInput from "./PasswordInput";
import ConfirmDialog, { type Ask } from "./ConfirmDialog";

type Profile = { active: boolean; name: string; avatar?: string; color: string };
type Props = { email: string; username: string; admin: boolean; hasPassword: boolean; google: boolean; profile: Profile | null };
type Msg = { text: string; bad?: boolean } | null;
const Note = ({ m }: { m: Msg }) => (m ? <p role={m.bad ? "alert" : "status"} className={"note" + (m.bad ? " bad" : "")}>{m.text}</p> : null);
const post = async (url: string, body: unknown, method = "POST") => {
  const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  return { ok: !!r?.ok, j: await r?.json().catch(() => null) };
};
const Code = ({ v, set }: { v: string; set: (v: string) => void }) => (
  <label className="fld">Código de 6 dígitos<input className="code sm" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={v} onChange={(e) => set(e.target.value.replace(/\D/g, ""))} required /></label>
);

export default function AccountPanel(p: Props) {
  const [busy, setBusy] = useState(""), [ask, setAsk] = useState<Ask>(null);
  // 1 · Perfil
  const [prof, setProf] = useState(p.profile), [name, setName] = useState(p.profile?.name ?? ""), [nameMsg, setNameMsg] = useState<Msg>(null), [photo, setPhoto] = useState(false);
  // 2 · Usuario
  const [user, setUser] = useState(p.username), [un, setUn] = useState(p.username), [unOk, setUnOk] = useState(false), [unMsg, setUnMsg] = useState<Msg>(null);
  // 3 · Correo
  const [email, setEmail] = useState(p.email), [newMail, setNewMail] = useState(""), [mailStep, setMailStep] = useState<"idle" | "code">("idle"), [mailCode, setMailCode] = useState(""), [mailMsg, setMailMsg] = useState<Msg>(null);
  // 4 · Contraseña
  const [hasPw, setHasPw] = useState(p.hasPassword), [pwStep, setPwStep] = useState<"idle" | "code">("idle"), [code, setCode] = useState(""), [pw, setPw] = useState(""), [pw2, setPw2] = useState(""), [pwMsg, setPwMsg] = useState<Msg>(null);
  // 5 · Estado
  const [stMsg, setStMsg] = useState<Msg>(null);

  async function saveName(e: React.FormEvent) {
    e.preventDefault(); setBusy("name");
    const { ok, j } = await post("/api/account/profile", { name }, "PATCH");
    setBusy("");
    if (!ok) return setNameMsg({ text: j?.error ?? "No se pudo guardar.", bad: true });
    setProf((x) => x && { ...x, name: j.name }); setName(j.name); setNameMsg({ text: "Listo. Ya se ve en tu portafolio." });
  }
  async function saveUsername(e: React.FormEvent) {
    e.preventDefault(); setBusy("un");
    const { ok, j } = await post("/api/account/username", { username: un }, "PATCH");
    setBusy("");
    if (!ok) return setUnMsg({ text: j?.error ?? "No se pudo cambiar el usuario.", bad: true });
    setUser(j.username); setUnOk(false);
    setUnMsg({ text: p.admin ? "Usuario actualizado." : `Listo. Tu enlace ahora es /user/@${j.username} y el anterior redirige aquí.` });
  }
  async function mailRequest(e: React.FormEvent) {
    e.preventDefault(); setBusy("mail"); setMailMsg(null);
    const { ok, j } = await post("/api/account/email/request", { email: newMail });
    setBusy("");
    if (!ok) return setMailMsg({ text: j?.error ?? "No se pudo enviar el código.", bad: true });
    setMailStep("code"); setMailMsg({ text: `Enviamos un código a ${newMail.trim()}.` });
  }
  async function mailConfirm(e: React.FormEvent) {
    e.preventDefault(); setBusy("mail");
    const { ok, j } = await post("/api/account/email/confirm", { code: mailCode });
    setBusy("");
    if (!ok) return setMailMsg({ text: j?.error ?? "No se pudo confirmar.", bad: true });
    setEmail(j.email); setMailStep("idle"); setMailCode(""); setNewMail("");
    setMailMsg({ text: `Tu correo ahora es ${j.email}. Avisamos a tu correo anterior con un enlace para deshacerlo si no fuiste tú.` });
  }
  async function pwSend() {
    setBusy("pw"); setPwMsg(null);
    const r = await authClient.emailOtp.sendVerificationOtp({ email, type: "forget-password" });
    setBusy("");
    if (r.error) return setPwMsg({ text: r.error.message || "No se pudo enviar el código.", bad: true });
    setPwStep("code"); setPwMsg({ text: `Enviamos un código a ${email}.` });
  }
  async function pwReset(e: React.FormEvent) {
    e.preventDefault();
    if (pw !== pw2) return setPwMsg({ text: "Las contraseñas no coinciden.", bad: true });
    setBusy("pw");
    const r = await authClient.emailOtp.resetPassword({ email, otp: code, password: pw });
    setBusy("");
    if (r.error) return setPwMsg({ text: "El código no es correcto o ya venció.", bad: true });
    setPwStep("idle"); setCode(""); setPw(""); setPw2(""); setHasPw(true);
    setPwMsg({ text: hasPw ? "Contraseña actualizada." : "Contraseña creada. Ya puedes ingresar con tu correo o usuario." });
  }
  async function setStatus(next: boolean) {
    setBusy("st");
    const { ok } = await post("/api/account/status", { active: next });
    setBusy("");
    if (!ok) return setStMsg({ text: "No se pudo actualizar la cuenta.", bad: true });
    setProf((x) => x && { ...x, active: next });
    setStMsg({ text: next ? "Cuenta reactivada. Tu portafolio vuelve a verse." : "Cuenta deshabilitada. Tu portafolio ya no es visible." });
  }

  return (
    <div className="acct-grid">
      {prof && (
        <section className="panel">
          <h2>Tu perfil</h2>
          <p className="sub">Tu nombre y tu foto se ven arriba de tu @usuario en el portafolio. Los cambios se aplican al instante.</p>
          <div className="me-row">
            <div className="av-center sm">
              <Avatar name={prof.name || user} color={prof.color} src={prof.avatar} size={84} />
              <button className="av-pen" aria-label="Foto de perfil" title="Foto de perfil" onClick={() => setPhoto(true)}><Icon n="edit" s={14} /></button>
            </div>
            <form onSubmit={saveName} className="pform grow">
              <label className="fld">Nombre para mostrar<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required autoComplete="name" /></label>
              <Note m={nameMsg} />
              <button className="btn" disabled={busy === "name" || !name.trim() || name.trim() === prof.name}>{busy === "name" ? "Guardando…" : "Guardar nombre"}</button>
            </form>
          </div>
        </section>
      )}

      <section className="panel">
        <h2>Nombre de usuario</h2>
        <p className="sub">{p.admin ? "Lo usas para ingresar." : "Es tu enlace público. Si lo cambias, el enlace anterior redirige al nuevo."}</p>
        <form onSubmit={saveUsername} className="pform">
          <UsernameField value={un} current={user} onChange={setUn} onStatus={setUnOk} />
          <Note m={unMsg} />
          <button className="btn" disabled={busy === "un" || !unOk || un === user}>{busy === "un" ? "Cambiando…" : "Cambiar usuario"}</button>
        </form>
      </section>

      <section className="panel">
        <h2>Correo</h2>
        <p className="sub">Tu correo actual es <b>{email}</b>{p.google && <span className="tag soft">Google</span>}. Te enviaremos un código al correo nuevo.</p>
        {mailStep === "idle" ? (
          <form onSubmit={mailRequest} className="pform">
            <label className="fld">Correo nuevo<input type="email" value={newMail} onChange={(e) => setNewMail(e.target.value)} autoComplete="email" required /></label>
            <Note m={mailMsg} />
            <button className="btn" disabled={busy === "mail" || !newMail.trim()}>{busy === "mail" ? "Enviando…" : "Enviar código"}</button>
          </form>
        ) : (
          <form onSubmit={mailConfirm} className="pform">
            <Note m={mailMsg} />
            <Code v={mailCode} set={setMailCode} />
            <div className="row-end">
              <button type="button" className="ghost" onClick={() => { setMailStep("idle"); setMailMsg(null); setMailCode(""); }}>Cancelar</button>
              <button className="btn" disabled={busy === "mail" || mailCode.length !== 6}>{busy === "mail" ? "Confirmando…" : "Cambiar correo"}</button>
            </div>
          </form>
        )}
      </section>

      <section className="panel">
        <h2>Contraseña</h2>
        {pwStep === "idle" ? <>
          <p className="sub">{hasPw ? "Para cambiarla te enviaremos un código a tu correo." : "Aún no tienes contraseña. Crea una para ingresar también con tu correo o usuario; te enviaremos un código."}</p>
          <Note m={pwMsg} />
          <button className="ghost" disabled={busy === "pw"} onClick={pwSend}>{busy === "pw" ? "Enviando…" : "Enviar código"}</button>
        </> : (
          <form onSubmit={pwReset} className="pform">
            <Note m={pwMsg} />
            <Code v={code} set={setCode} />
            <PasswordInput label="Nueva contraseña" value={pw} onChange={setPw} autoComplete="new-password" hint="Mínimo 8 caracteres." />
            <PasswordInput label="Confirma la contraseña" value={pw2} onChange={setPw2} autoComplete="new-password" />
            <div className="row-end">
              <button type="button" className="ghost" onClick={() => { setPwStep("idle"); setPwMsg(null); }}>Cancelar</button>
              <button className="btn" disabled={busy === "pw" || code.length !== 6 || pw.length < 8 || !pw2}>{busy === "pw" ? "Guardando…" : hasPw ? "Cambiar contraseña" : "Crear contraseña"}</button>
            </div>
          </form>
        )}
      </section>

      {prof && (
        <section className={"panel" + (prof.active ? " danger-zone" : "")}>
          <h2>{prof.active ? "Deshabilitar cuenta" : "Cuenta deshabilitada"}</h2>
          <p className="sub">{prof.active
            ? "Tu portafolio dejará de verse y saldrá del buscador. No se borra nada: al reactivarla vuelve tal como estaba."
            : "Tu portafolio está oculto. Al reactivarla vuelve a verse tal como estaba publicado."}</p>
          <Note m={stMsg} />
          {prof.active
            ? <button className="danger" disabled={busy === "st"} onClick={() => setAsk({ title: "¿Deshabilitar tu cuenta?", text: "Tu portafolio dejará de ser público de inmediato.", yes: "Deshabilitar", onYes: () => setStatus(false) })}>Deshabilitar cuenta</button>
            : <button className="btn" disabled={busy === "st"} onClick={() => setStatus(true)}>Reactivar cuenta</button>}
        </section>
      )}
      {photo && prof && <PhotoModal name={prof.name || user} color={prof.color} src={prof.avatar} onClose={() => setPhoto(false)} onChange={(avatar) => setProf((x) => x && { ...x, avatar })} />}
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
    </div>
  );
}
