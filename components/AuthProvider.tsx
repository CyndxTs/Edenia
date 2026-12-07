"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";
import Icon from "./Icon";
import UsernameField from "./UsernameField";
import PasswordInput from "./PasswordInput";

type Step = "login" | "otp" | "otp-code" | "signup" | "code";
const Ctx = createContext<{ open: (m: "login" | "signup") => void }>({ open: () => {} });
export const useAuth = () => useContext(Ctx);
export const GoogleMark = (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);
const TITLE: Record<Step, [string, string]> = {
  login: ["Bienvenido de vuelta", "Ingresa con tu correo o tu @usuario."],
  otp: ["Ingresa con un código", "Te enviaremos un código de 6 dígitos a tu correo."],
  "otp-code": ["Revisa tu correo", ""],
  signup: ["Crea tu cuenta", "Tu portafolio de proyectos, en un solo enlace."],
  code: ["Verifica tu correo", ""],
};
const go = () => { location.href = "/continuar"; };

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const { data: session } = authClient.useSession();
  const [step, setStep] = useState<Step>("login");
  const [f, setF] = useState({ id: "", email: "", username: "", pw: "", pw2: "", code: "", terms: false });
  const [unOk, setUnOk] = useState(false);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [restricted, setRestricted] = useState(true);
  const set = (p: Partial<typeof f>) => setF((o) => ({ ...o, ...p }));
  const su = session?.user as { username?: string | null; role?: string | null } | undefined;

  const open = useCallback((m: "login" | "signup") => { setStep(m); setMsg(null); if (!ref.current?.open) ref.current?.showModal(); }, []);
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    if (sp.get("ingresar")) open("login");
    const t = sp.get("invitacion");
    if (t && location.pathname !== "/nueva-cuenta") location.replace("/nueva-cuenta?invitacion=" + encodeURIComponent(t)); // enlaces antiguos
  }, [open]);
  // Una cuenta de Google sin usuario todavía no está creada del todo: se termina en /nueva-cuenta.
  useEffect(() => { if (su && !su.username && su.role !== "admin" && !path.startsWith("/nueva-cuenta")) location.replace("/nueva-cuenta"); }, [su, path]);
  useEffect(() => {
    if (step === "signup") fetch("/api/public-settings").then((r) => r.json()).then((j) => setRestricted(j.invite_only !== false)).catch(() => {});
  }, [step]);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const id = f.id.trim();
    const r = id.includes("@") ? await authClient.signIn.email({ email: id, password: f.pw }) : await authClient.signIn.username({ username: id.toLowerCase().replace(/^@/, ""), password: f.pw });
    setBusy(false);
    if (r.error) {
      if (/verif/i.test(r.error.message ?? "") && id.includes("@")) {
        set({ email: id }); await authClient.emailOtp.sendVerificationOtp({ email: id, type: "email-verification" }); setStep("code");
        return setMsg({ text: "Tu correo aún no está verificado. Te enviamos un código." });
      }
      return setMsg({ text: r.error.message || "Correo, usuario o contraseña incorrectos.", bad: true });
    }
    go();
  }
  async function sendLoginCode(e?: React.FormEvent) {
    e?.preventDefault(); setMsg(null); setBusy(true);
    const r = await authClient.emailOtp.sendVerificationOtp({ email: f.email.trim(), type: "sign-in" });
    setBusy(false);
    if (r.error) return setMsg({ text: r.error.message || "No pudimos enviar el código.", bad: true });
    setStep("otp-code"); setMsg(null);
  }
  async function loginWithCode(e: React.FormEvent) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const r = await authClient.signIn.emailOtp({ email: f.email.trim(), otp: f.code });
    setBusy(false);
    if (r.error) return setMsg({ text: r.error.message || "El código no es correcto o ya venció.", bad: true });
    go();
  }
  async function signup(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (f.pw.length < 8) return setMsg({ text: "La contraseña debe tener al menos 8 caracteres.", bad: true });
    if (f.pw !== f.pw2) return setMsg({ text: "Las contraseñas no coinciden.", bad: true });
    setBusy(true);
    const r = await authClient.signUp.email({ email: f.email.trim(), password: f.pw, name: f.username, username: f.username });
    setBusy(false);
    if (r.error) return setMsg({ text: r.error.message || "No pudimos crear la cuenta.", bad: true });
    setStep("code"); setMsg(null);
  }
  async function verify(e: React.FormEvent) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const v = await authClient.emailOtp.verifyEmail({ email: f.email.trim(), otp: f.code });
    if (v.error) { setBusy(false); return setMsg({ text: v.error.message || "El código no es correcto o ya venció.", bad: true }); }
    const s = await authClient.signIn.email({ email: f.email.trim(), password: f.pw });
    setBusy(false);
    if (s.error) { setStep("login"); set({ id: f.email }); return setMsg({ text: "Correo verificado. Ya puedes ingresar." }); }
    go();
  }
  async function google() {
    setMsg(null);
    const r = await authClient.signIn.social({ provider: "google", callbackURL: "/continuar" });
    if (r?.error) setMsg({ text: r.error.message || "El ingreso con Google no está disponible todavía.", bad: true });
  }

  const [title, sub] = TITLE[step];
  const note = msg && <p role={msg.bad ? "alert" : "status"} className={"note" + (msg.bad ? " bad" : "")}>{msg.text}</p>;
  const code = (onSubmit: (e: React.FormEvent) => void, label: string, resend: () => void) => (
    <form className="mform" onSubmit={onSubmit}>
      <input className="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} autoFocus value={f.code}
        onChange={(e) => set({ code: e.target.value.replace(/\D/g, "") })} aria-label="Código de 6 dígitos" placeholder="000000" />
      {note}
      <button className="btn lg" disabled={busy || f.code.length !== 6}>{busy ? "Verificando…" : label}</button>
      <button type="button" className="link center" onClick={resend}>Reenviar código</button>
    </form>
  );

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <dialog ref={ref} className="modal" aria-labelledby="auth-t" onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <div className="mbox">
          <button className="icon-btn mx" aria-label="Cerrar" onClick={() => ref.current?.close()}><Icon n="x" /></button>
          <header className="mhead">
            <Logo size={40} />
            <h2 id="auth-t">{title}</h2>
            <p>{step === "code" || step === "otp-code" ? <>Escribe el código de 6 dígitos que enviamos a <b>{f.email}</b>.</> : sub}</p>
          </header>

          {step === "code" && code(verify, "Verificar y entrar", async () => { await authClient.emailOtp.sendVerificationOtp({ email: f.email.trim(), type: "email-verification" }); setMsg({ text: "Te enviamos un código nuevo." }); })}
          {step === "otp-code" && code(loginWithCode, "Entrar", () => sendLoginCode())}

          {step === "otp" && (
            <form className="mform" onSubmit={sendLoginCode}>
              <label className="fld">Correo<input type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" required autoFocus /></label>
              {note}
              <button className="btn lg" disabled={busy}>{busy ? "Enviando…" : "Enviarme un código"}</button>
              <button type="button" className="link center" onClick={() => { setStep("login"); setMsg(null); }}>Volver a ingresar con contraseña</button>
            </form>
          )}

          {step === "login" && (
            <form className="mform" onSubmit={login}>
              <label className="fld">Correo o @usuario<input value={f.id} onChange={(e) => set({ id: e.target.value })} autoComplete="username" required autoFocus spellCheck={false} /></label>
              <PasswordInput value={f.pw} onChange={(v) => set({ pw: v })} autoComplete="current-password" />
              {note}
              <button className="btn lg" disabled={busy}>{busy ? "Un momento…" : "Ingresar"}</button>
              <button type="button" className="link center" onClick={() => { set({ email: f.id.includes("@") ? f.id : f.email }); setStep("otp"); setMsg(null); }}>Ingresar con un código por correo</button>
              <div className="or"><span>o</span></div>
              <button type="button" className="ghost lg gbtn" onClick={google}>{GoogleMark}Continuar con Google</button>
              <p className="swap">¿Todavía no tienes cuenta? <button type="button" className="link" onClick={() => open("signup")}>Regístrate</button></p>
            </form>
          )}

          {step === "signup" && (
            <form className="mform" onSubmit={signup}>
              {restricted && <p className="notice" role="note">El registro está restringido a cuentas invitadas por el administrador mientras esta opción esté activada. Usa el correo al que llegó tu invitación.</p>}
              <label className="fld">Correo<input type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" required /></label>
              <UsernameField value={f.username} onChange={(v) => set({ username: v })} onStatus={setUnOk} />
              <PasswordInput value={f.pw} onChange={(v) => set({ pw: v })} autoComplete="new-password" hint="Mínimo 8 caracteres." />
              <PasswordInput label="Confirma la contraseña" value={f.pw2} onChange={(v) => set({ pw2: v })} autoComplete="new-password"
                hint={f.pw2 && f.pw !== f.pw2 ? "No coincide con la contraseña." : undefined} />
              <label className="chk"><input type="checkbox" checked={f.terms} onChange={(e) => set({ terms: e.target.checked })} />
                <span>Acepto los <a href="/terminos" target="_blank">Términos y condiciones</a> y la <a href="/privacidad" target="_blank">Política de privacidad</a>.</span></label>
              {note}
              <button className="btn lg" disabled={busy || !unOk || !f.terms || f.pw.length < 8 || f.pw !== f.pw2}>{busy ? "Un momento…" : "Crear cuenta"}</button>
              <div className="or"><span>o</span></div>
              <button type="button" className="ghost lg gbtn" onClick={google}>{GoogleMark}Continuar con Google</button>
              <p className="swap">¿Ya tienes cuenta? <button type="button" className="link" onClick={() => open("login")}>Ingresa</button></p>
            </form>
          )}
        </div>
      </dialog>
    </Ctx.Provider>
  );
}
