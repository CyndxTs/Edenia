"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";
import Icon from "./Icon";
import UsernameField from "./UsernameField";
import PasswordInput from "./PasswordInput";

type Step = "login" | "signup" | "code" | "complete";
const Ctx = createContext<{ open: (m: "login" | "signup") => void }>({ open: () => {} });
export const useAuth = () => useContext(Ctx);

const G = (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);
const TITLE: Record<Step, [string, string]> = {
  login: ["Bienvenido de vuelta", "Ingresa con tu correo o tu nombre de usuario."],
  signup: ["Crea tu cuenta", "Tu portafolio de proyectos, en un solo enlace."],
  code: ["Verifica tu correo", ""],
  complete: ["Completa tu cuenta", "Elige tu nombre de usuario para terminar."],
};

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [step, setStep] = useState<Step>("login");
  const [f, setF] = useState({ id: "", email: "", username: "", pw: "", code: "", terms: false });
  const [unOk, setUnOk] = useState(false);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [restricted, setRestricted] = useState(true);
  const [invited, setInvited] = useState<string | null>(null);
  const set = (p: Partial<typeof f>) => setF((o) => ({ ...o, ...p }));
  const su = session?.user as { username?: string | null; role?: string | null; email?: string } | undefined;
  const needsComplete = !!su && !su.username && su.role !== "admin";

  const open = useCallback((m: "login" | "signup") => { setStep(m); setMsg(null); ref.current?.showModal(); }, []);
  const close = () => { if (step !== "complete") ref.current?.close(); };
  const done = () => { ref.current?.close(); setF({ id: "", email: "", username: "", pw: "", code: "", terms: false }); router.refresh(); };

  useEffect(() => {
    const sp = new URLSearchParams(location.search), token = sp.get("invitacion");
    if (sp.get("ingresar")) open("login");
    if (!token) return;
    history.replaceState(null, "", location.pathname);
    fetch("/api/invitations?token=" + encodeURIComponent(token)).then(async (r) => {
      const j = await r.json().catch(() => null);
      open("signup");
      if (r.ok && j?.email) { setInvited(j.email); set({ email: j.email }); }
      else setMsg({ text: j?.error ?? "La invitación no es válida.", bad: true });
    }).catch(() => {});
  }, [open]);
  useEffect(() => { if (needsComplete) { setStep("complete"); setMsg(null); ref.current?.showModal(); } }, [needsComplete]);
  useEffect(() => {
    if (step === "signup") fetch("/api/public-settings").then((r) => r.json()).then((j) => setRestricted(j.invite_only !== false)).catch(() => {});
  }, [step]);

  async function sendCode(email: string) {
    await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" });
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (f.pw.length < 8) return setMsg({ text: "La contraseña debe tener al menos 8 caracteres.", bad: true });
    setBusy(true);
    const up = step === "signup";
    const r = up
      ? await authClient.signUp.email({ email: f.email.trim(), password: f.pw, name: f.username, username: f.username })
      : f.id.includes("@")
        ? await authClient.signIn.email({ email: f.id.trim(), password: f.pw })
        : await authClient.signIn.username({ username: f.id.trim().toLowerCase(), password: f.pw });
    setBusy(false);
    if (r.error) {
      if (!up && /verif/i.test(r.error.message ?? "") && f.id.includes("@")) {
        set({ email: f.id.trim() }); await sendCode(f.id.trim()); setStep("code");
        return setMsg({ text: "Tu correo aún no está verificado. Te enviamos un código." });
      }
      return setMsg({ text: r.error.message || "No pudimos completar la operación. Revisa tus datos.", bad: true });
    }
    if (up) { setStep("code"); return setMsg(null); }
    done();
  }
  async function verify(e: React.FormEvent) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const v = await authClient.emailOtp.verifyEmail({ email: f.email, otp: f.code });
    if (v.error) { setBusy(false); return setMsg({ text: v.error.message || "El código no es correcto o ya venció.", bad: true }); }
    const s = await authClient.signIn.email({ email: f.email, password: f.pw });
    setBusy(false);
    if (s.error) { setStep("login"); set({ id: f.email }); return setMsg({ text: "Correo verificado. Ya puedes ingresar." }); }
    done();
  }
  async function complete(e: React.FormEvent) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const r = await fetch("/api/account/complete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: f.username, terms: f.terms }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok) return setMsg({ text: j?.error ?? "No se pudo completar tu cuenta.", bad: true });
    location.reload();
  }
  async function google() {
    setMsg(null);
    const r = await authClient.signIn.social({ provider: "google", callbackURL: location.href });
    if (r?.error) setMsg({ text: r.error.message || "El ingreso con Google no está disponible todavía.", bad: true });
  }

  const [title, sub] = TITLE[step];
  const terms = (
    <label className="chk">
      <input type="checkbox" checked={f.terms} onChange={(e) => set({ terms: e.target.checked })} />
      <span>Acepto los <a href="/terminos" target="_blank">Términos y condiciones</a> y la <a href="/privacidad" target="_blank">Política de privacidad</a>.</span>
    </label>
  );
  const note = msg && <p role={msg.bad ? "alert" : "status"} className={"note" + (msg.bad ? " bad" : "")}>{msg.text}</p>;

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <dialog ref={ref} className="modal" aria-labelledby="auth-t" onCancel={(e) => step === "complete" && e.preventDefault()}
        onClick={(e) => e.target === ref.current && close()}>
        <div className="mbox">
          {step !== "complete" && <button className="icon-btn mx" aria-label="Cerrar" onClick={close}><Icon n="x" /></button>}
          <header className="mhead">
            <Logo size={40} />
            <h2 id="auth-t">{title}</h2>
            <p>{step === "code" ? <>Escribe el código de 6 dígitos que enviamos a <b>{f.email}</b>.</> : sub}</p>
          </header>

          {step === "code" && (
            <form className="mform" onSubmit={verify}>
              <input className="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} autoFocus value={f.code}
                onChange={(e) => set({ code: e.target.value.replace(/\D/g, "") })} aria-label="Código de 6 dígitos" placeholder="000000" />
              {note}
              <button className="btn lg" disabled={busy || f.code.length !== 6}>{busy ? "Verificando…" : "Verificar y entrar"}</button>
              <button type="button" className="link center" onClick={async () => { await sendCode(f.email); setMsg({ text: "Te enviamos un código nuevo." }); }}>Reenviar código</button>
            </form>
          )}

          {step === "complete" && (
            <form className="mform" onSubmit={complete}>
              <UsernameField value={f.username} onChange={(v) => set({ username: v })} onStatus={setUnOk} />
              {terms}
              {note}
              <button className="btn lg" disabled={busy || !unOk || !f.terms}>{busy ? "Creando…" : "Crear mi cuenta"}</button>
              <button type="button" className="link center" onClick={async () => { await authClient.signOut(); location.reload(); }}>Cancelar y salir</button>
            </form>
          )}

          {(step === "login" || step === "signup") && (
            <form className="mform" onSubmit={submit}>
              {step === "signup" && invited && <p className="notice ok" role="note">Te invitaron con <b>{invited}</b>. Elige tu usuario y una contraseña.</p>}
              {step === "signup" && restricted && !invited && (
                <p className="notice" role="note">El registro está restringido a cuentas invitadas por el administrador mientras esta opción esté activada. Usa el correo al que llegó tu invitación.</p>
              )}
              {step === "signup" ? <>
                <label className="fld">Correo<input type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" required readOnly={!!invited && f.email === invited} /></label>
                <UsernameField value={f.username} onChange={(v) => set({ username: v })} onStatus={setUnOk} />
                <PasswordInput value={f.pw} onChange={(v) => set({ pw: v })} autoComplete="new-password" hint="Mínimo 8 caracteres." />
                {terms}
              </> : <>
                <label className="fld">Correo o usuario<input value={f.id} onChange={(e) => set({ id: e.target.value })} autoComplete="username" required autoFocus spellCheck={false} /></label>
                <PasswordInput value={f.pw} onChange={(v) => set({ pw: v })} autoComplete="current-password" />
              </>}
              {note}
              <button className="btn lg" disabled={busy || (step === "signup" && (!unOk || !f.terms))}>
                {busy ? "Un momento…" : step === "signup" ? "Crear cuenta" : "Ingresar"}
              </button>
              <div className="or"><span>o</span></div>
              <button type="button" className="ghost lg gbtn" onClick={google}>{G}Continuar con Google</button>
              <p className="swap">
                {step === "signup" ? "¿Ya tienes cuenta? " : "¿Todavía no tienes cuenta? "}
                <button type="button" className="link" onClick={() => open(step === "signup" ? "login" : "signup")}>{step === "signup" ? "Ingresa" : "Regístrate"}</button>
              </p>
            </form>
          )}
        </div>
      </dialog>
    </Ctx.Provider>
  );
}
