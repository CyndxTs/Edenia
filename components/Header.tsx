"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "./AuthProvider";
import SearchBar from "./SearchBar";
import Logo from "./Logo";
import Icon from "./Icon";
import { profileUrl } from "@/lib/paths";

type U = { name?: string; username?: string | null; role?: string | null };
export default function Header({ initial }: { initial: U | null }) {
  const { data, isPending } = authClient.useSession();
  const { open } = useAuth();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // Mientras el cliente confirma la sesión se usa la del servidor: los botones correctos aparecen desde el primer render.
  const u = (isPending ? initial : (data?.user as U | undefined)) ?? null;
  const search = path !== "/" && !path.startsWith("/buscar");

  useEffect(() => {
    if (!menu) return;
    const c = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setMenu(false);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("click", c); document.addEventListener("keydown", k);
    box.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => { document.removeEventListener("click", c); document.removeEventListener("keydown", k); };
  }, [menu]);

  return (
    <header className="hdr">
      <div className="hdr-in">
        <a className="brand" href="/" aria-label="Edenia, inicio"><Logo size={28} />Edenia</a>
        {search && <div className="hdr-search"><SearchBar size="sm" /></div>}
        <div className="hdr-end">
          {search && <a className="icon-btn hdr-search-m" href="/buscar" aria-label="Buscar usuarios"><Icon n="search" /></a>}
          {u ? (
            <div className="menu" ref={box}>
              <button className="who" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
                <span className="mini" aria-hidden>{(u.name?.[0] ?? "?").toUpperCase()}</span><span className="who-n">{u.name}</span>
              </button>
              {menu && (
                <div className="drop" role="menu">
                  {u.role === "admin" && <a role="menuitem" href="/admin"><Icon n="shield" />Administración</a>}
                  <a role="menuitem" href="/cuenta"><Icon n="user" />Mi cuenta</a>
                  {u.role !== "admin" && u.username && <a role="menuitem" href={profileUrl(u.username)}><Icon n="layout" />Mi portafolio</a>}
                  <button role="menuitem" onClick={async () => { await authClient.signOut(); location.href = "/"; }}><Icon n="logout" />Cerrar sesión</button>
                </div>
              )}
            </div>
          ) : (
            <nav className="hdr-auth">
              <button className="ghost" onClick={() => open("login")}>Ingresar</button>
              <button className="btn" onClick={() => open("signup")}>Registrarse</button>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
