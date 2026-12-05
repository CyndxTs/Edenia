"use client";
import { useState } from "react";
import Logo from "./Logo";
import { authClient } from "@/lib/auth-client";

export default function AuthForm({ mode, restricted = false }: { mode: "login" | "signup"; restricted?: boolean }) {
  const up = mode === "signup";
  const [f, setF] = useState({ id: "", email: "", username: "", pw: "" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const on = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (f.pw.length < 8) return setMsg("La contraseña debe tener al menos 8 caracteres.");
    if (up && !/^[a-z0-9_]{3,20}$/.test(f.username)) return setMsg("Usuario: 3 a 20 caracteres, solo minúsculas, números y guion bajo.");
    setBusy(true);
    const r = up
      ? await authClient.signUp.email({ email: f.email, password: f.pw, name: f.username, username: f.username })
      : f.id.includes("@") ? await authClient.signIn.email({ email: f.id, password: f.pw }) : await authClient.signIn.username({ username: f.id, password: f.pw });
    setBusy(false);
    if (r.error) return setMsg(r.error.message || "No se pudo completar. Revisa tus datos.");
    location.href = "/";
  }
  async function google() {
    const r = await authClient.signIn.social({ provider: "google", callbackURL: "/" });
    if (r?.error) setMsg(r.error.message || "Google no está configurado todavía.");
  }
  return (
    <main className="authbox">
      <a className="brand" href="/"><Logo size={30} />Edenia</a>
      <h1>{up ? "Crear cuenta" : "Iniciar sesión"}</h1>
      {up && restricted && <p className="notice" role="note">El registro está restringido a cuentas invitadas por el administrador del sistema mientras esta opción esté activada. Regístrate con el correo al que llegó tu invitación.</p>}
      <form onSubmit={submit}>
        {up ? <>
          <label className="field"><span>Correo</span><input type="email" value={f.email} onChange={on("email")} autoComplete="email" required /></label>
          <label className="field"><span>Usuario</span><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value.toLowerCase() })} autoComplete="username" required /></label>
        </> : <label className="field"><span>Correo o usuario</span><input value={f.id} onChange={on("id")} autoComplete="username" required /></label>}
        <label className="field"><span>Contraseña</span><input type="password" value={f.pw} onChange={on("pw")} autoComplete={up ? "new-password" : "current-password"} required /></label>
        <button className="btn wide" disabled={busy}>{busy ? "Un momento…" : up ? "Crear cuenta" : "Entrar"}</button>
        {msg && <p role="alert" className="err">{msg}</p>}
      </form>
      <button className="ghost wide" onClick={google}>Continuar con Google</button>
      <p>{up ? <>¿Ya tienes cuenta? <a href="/login">Inicia sesión</a></> : <>¿No tienes cuenta? <a href="/signup">Créala</a></>}</p>
    </main>
  );
}
