"use client";
import { useState } from "react";
// Enlace del aviso que llega al correo anterior cuando alguien cambia el correo de la cuenta.
export default function Recover({ token }: { token: string }) {
  const [busy, setBusy] = useState(false), [res, setRes] = useState<{ ok: boolean; text: string } | null>(null);
  async function go() {
    setBusy(true);
    const r = await fetch("/api/account/email/recover", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    setRes(r?.ok ? { ok: true, text: `Tu cuenta volvió a usar ${j.email} y cerramos todas las sesiones abiertas. Ingresa con un código y cambia tu contraseña.` } : { ok: false, text: j?.error ?? "No se pudo recuperar la cuenta." });
  }
  return (
    <main className="narrow center-page newacc">
      <div className="panel">
        <h1>Recuperar tu cuenta</h1>
        {res ? <>
          <p role="status" className={"note" + (res.ok ? "" : " bad")}>{res.text}</p>
          {res.ok && <a className="btn" href="/?ingresar=1">Ingresar</a>}
        </> : <>
          <p className="sub">Si no fuiste tú quien cambió el correo, devolveremos la cuenta a tu correo anterior y cerraremos todas las sesiones.</p>
          <button className="btn" disabled={busy || !token} onClick={go}>{busy ? "Recuperando…" : "Recuperar mi cuenta"}</button>
        </>}
      </div>
    </main>
  );
}
