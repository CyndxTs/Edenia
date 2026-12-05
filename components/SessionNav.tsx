"use client";
import { authClient } from "@/lib/auth-client";
export default function SessionNav() {
  const { data, isPending } = authClient.useSession();
  const u = data?.user as { name?: string; username?: string; role?: string } | undefined;
  if (isPending) return <nav aria-hidden />;
  if (!u) return <nav><a href="/login">Iniciar sesión</a><a className="btn" href="/signup">Crear cuenta</a></nav>;
  return (
    <nav>
      {u.role === "admin" ? <span className="mut">Administrador</span> : <a href={"/@" + u.username}>Mi portafolio</a>}
      <button className="ghost" onClick={async () => { await authClient.signOut(); location.href = "/"; }}>Cerrar sesión</button>
    </nav>
  );
}
