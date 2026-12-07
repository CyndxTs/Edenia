"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "../Icon";
import Avatar from "../Avatar";
import ConfirmDialog, { type Ask } from "../ConfirmDialog";
import { profileUrl } from "@/lib/paths";
import type { AdminUser } from "@/services/admin";

type F = { role: string; status: string; pub: string };
type Msg = { text: string; bad?: boolean } | null;
const NONE: F = { role: "all", status: "all", pub: "all" };
const OPTS: { k: keyof F; label: string; o: [string, string][] }[] = [
  { k: "role", label: "Rol", o: [["all", "Todos"], ["user", "Usuarios"], ["admin", "Administradores"]] },
  { k: "status", label: "Estado", o: [["all", "Todas"], ["active", "Activas"], ["disabled", "Deshabilitadas"], ["hidden", "Ocultas por el usuario"]] },
  { k: "pub", label: "Portafolio", o: [["all", "Todos"], ["published", "Publicados"], ["unpublished", "Sin publicar"]] },
];
const date = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium" });

// La BD entrega bloques de 30; la tabla muestra 10 por página y guarda en memoria todo lo traído.
// Solo se vuelve a pedir al servidor al editar, al pulsar Actualizar, al buscar o al cambiar filtros.
export default function UsersTab({ meId, initial, canInvite }: { meId: string; initial: { items: AdminUser[]; hasMore: boolean }; canInvite: boolean }) {
  const [items, setItems] = useState(initial.items);
  const [more, setMore] = useState(initial.hasMore);
  const [page, setPage] = useState(0);
  const [text, setText] = useState(""), [q, setQ] = useState("");
  const [f, setF] = useState<F>(NONE);
  const [busy, setBusy] = useState(false);
  const [openF, setOpenF] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const [invite, setInvite] = useState(false);
  const first = useRef(true), fbox = useRef<HTMLDivElement>(null), seq = useRef(0);
  const nF = Object.values(f).filter((v) => v !== "all").length;
  const pages = Math.max(1, Math.ceil(items.length / 10));

  const url = (block: number) => "/api/admin/users?" + new URLSearchParams({ q, ...f, block: String(block) });
  async function load(keepPage: boolean) {
    const id = ++seq.current; setBusy(true);
    const need = keepPage ? Math.floor((page * 10) / 30) + 1 : 1;
    let all: AdminUser[] = [], has = false;
    for (let b = 0; b < need; b++) {
      const r = await fetch(url(b)).then((x) => (x.ok ? x.json() : null)).catch(() => null);
      if (!r) { if (id === seq.current) { setBusy(false); setMsg({ text: "No se pudo cargar la lista. Intenta de nuevo.", bad: true }); } return; }
      all = all.concat(r.items); has = r.hasMore;
      if (!r.hasMore) break;
    }
    if (id !== seq.current) return; // una carga más reciente ganó
    setItems(all); setMore(has); setBusy(false);
    setPage(keepPage ? Math.min(page, Math.max(0, Math.ceil(all.length / 10) - 1)) : 0);
  }
  async function next() {
    if (page + 1 < pages) return setPage(page + 1);
    if (!more || busy) return;
    setBusy(true);
    const r = await fetch(url(Math.floor(items.length / 30))).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    setBusy(false);
    if (!r?.items?.length) return setMore(false);
    setItems([...items, ...r.items]); setMore(r.hasMore); setPage(page + 1);
  }

  useEffect(() => { const t = setTimeout(() => setQ(text.trim()), 350); return () => clearTimeout(t); }, [text]);
  useEffect(() => { if (first.current) { first.current = false; return; } load(false); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [q, f]);
  useEffect(() => {
    if (!openF && !menu) return;
    const c = (e: MouseEvent) => { const t = e.target as HTMLElement; if (!t.closest(".fpop, [data-f], .rmenu, [data-m]")) { setOpenF(false); setMenu(null); } };
    const k = (e: KeyboardEvent) => e.key === "Escape" && (setOpenF(false), setMenu(null));
    document.addEventListener("mousedown", c); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", c); document.removeEventListener("keydown", k); };
  }, [openF, menu]);
  useEffect(() => { if (!msg || msg.bad) return; const t = setTimeout(() => setMsg(null), 5000); return () => clearTimeout(t); }, [msg]);

  async function act(u: AdminUser, action: string) {
    const r = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setMsg(r?.ok ? { text: `${u.name || u.email}: ${j.message}` } : { text: j?.error ?? "No se pudo aplicar el cambio.", bad: true });
    if (r?.ok) load(true);
  }
  function confirm(u: AdminUser, action: string) {
    setMenu(null);
    const who = u.name || u.email;
    const A: Record<string, Ask> = {
      make_admin: { title: `¿Hacer administrador a ${who}?`, text: "Podrá gestionar cuentas y parámetros. Su portafolio dejará de publicarse, pero no se borra.", yes: "Hacer administrador", tone: "normal", onYes: () => act(u, "make_admin") },
      make_user: { title: `¿Quitarle el rol de administrador a ${who}?`, text: "Volverá a ser usuario. Su portafolio quedará como borrador hasta que lo publique.", yes: "Quitar administrador", onYes: () => act(u, "make_user") },
      disable: { title: `¿Deshabilitar la cuenta de ${who}?`, text: "No podrá ingresar y se cerrarán sus sesiones. Su portafolio queda oculto, no se borra.", yes: "Deshabilitar", onYes: () => act(u, "disable") },
      enable: { title: `¿Habilitar la cuenta de ${who}?`, text: "Podrá volver a ingresar. Si su portafolio estaba publicado, vuelve a verse.", yes: "Habilitar", tone: "normal", onYes: () => act(u, "enable") },
    };
    setAsk(A[action]);
  }

  return (
    <div className="users">
      <div className="utools">
        <label className="search search-sm usearch">
          <Icon n="search" s={17} />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Buscar por nombre, usuario o correo" aria-label="Buscar cuentas" />
        </label>
        <div className="fwrap">
          <button className={"ghost" + (nF ? " on" : "")} data-f aria-expanded={openF} onClick={() => setOpenF(!openF)}><Icon n="filter" s={16} />Filtros{nF > 0 && <b className="badge">{nF}</b>}</button>
          {openF && (
            <div className="fpop" role="dialog" aria-label="Filtros">
              {OPTS.map((g) => (
                <div key={g.k} className="fgrp"><span className="lbl">{g.label}</span>
                  <div className="chipsel">{g.o.map(([v, l]) => <button key={v} aria-pressed={f[g.k] === v} onClick={() => setF({ ...f, [g.k]: v })}>{l}</button>)}</div>
                </div>
              ))}
              <button className="link" disabled={!nF} onClick={() => setF(NONE)}>Limpiar filtros</button>
            </div>
          )}
        </div>
        <button className={"icon-btn bordered" + (busy ? " spin" : "")} aria-label="Actualizar la tabla" title="Actualizar" onClick={() => load(true)} disabled={busy}><Icon n="refresh" /></button>
        <button className="btn uinvite" disabled={!canInvite} title={canInvite ? "" : "Activa «Enviar enlaces de invitación» en Parámetros"} onClick={() => setInvite(true)}><Icon n="mail" s={16} />Invitar</button>
      </div>

      {msg && <p role={msg.bad ? "alert" : "status"} className={"note" + (msg.bad ? " bad" : "")}>{msg.text}</p>}

      <div className={"tablewrap" + (busy ? " loading" : "")}>
        <table className="utable">
          <thead><tr><th>Cuenta</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Portafolio</th><th>Creada</th><th><span className="sr">Acciones</span></th></tr></thead>
          <tbody>
            {items.slice(page * 10, page * 10 + 10).map((u) => {
              const self = u.id === meId, admin = u.role === "admin";
              return (
                <tr key={u.id}>
                  <td><span className="ucell"><Avatar name={u.name || u.email} color={u.avatarColor} src={u.avatar} size={34} /><span><b>{u.name || "Sin nombre"}{self && <span className="you">Tú</span>}</b><span className="hint">{u.username ? "@" + u.username : "Sin usuario"}</span></span></span></td>
                  <td className="mail">{u.email}</td>
                  <td>{admin ? <span className="tag adm"><Icon n="shield" s={13} />Admin</span> : <span className="tag soft">Usuario</span>}</td>
                  <td>{u.banned ? <span className="st bad">Deshabilitada</span> : u.hidden ? <span className="st warn">Oculta por el usuario</span> : <span className="st ok">Activa</span>}</td>
                  <td>{admin ? <span className="hint">No aplica</span> : u.published ? <span className="st ok">Publicado</span> : <span className="hint">Sin publicar</span>}</td>
                  <td className="hint nowrap">{date.format(new Date(u.created))}</td>
                  <td className="rcell">
                    <button className="icon-btn" data-m aria-label={"Acciones para " + (u.name || u.email)} aria-expanded={menu === u.id} disabled={self} title={self ? "Es tu cuenta" : "Acciones"} onClick={() => setMenu(menu === u.id ? null : u.id)}><Icon n="more" /></button>
                    {menu === u.id && (
                      <div className="rmenu drop" role="menu">
                        {admin ? <button role="menuitem" onClick={() => confirm(u, "make_user")}><Icon n="user" />Quitar administrador</button>
                          : <button role="menuitem" onClick={() => confirm(u, "make_admin")}><Icon n="shield" />Hacer administrador</button>}
                        {u.banned ? <button role="menuitem" onClick={() => confirm(u, "enable")}><Icon n="check" />Habilitar cuenta</button>
                          : <button role="menuitem" className="danger-t" onClick={() => confirm(u, "disable")}><Icon n="x" />Deshabilitar cuenta</button>}
                        {u.published && !u.banned && !u.hidden && u.username && <a role="menuitem" href={profileUrl(u.username)} target="_blank" rel="noreferrer"><Icon n="external" />Ver portafolio</a>}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!items.length && !busy && (
          <div className="empty flat"><h2>No hay cuentas que coincidan</h2><p>Prueba con otra búsqueda{nF ? " o quita los filtros" : ""}.</p>{nF > 0 && <button className="ghost sm" onClick={() => setF(NONE)}>Limpiar filtros</button>}</div>
        )}
      </div>

      {(pages > 1 || more) && (
        <nav className="pager" aria-label="Páginas de cuentas">
          <button className="ghost" disabled={page === 0 || busy} onClick={() => setPage(page - 1)}>Anterior</button>
          <span>Página {page + 1}{!more ? ` de ${pages}` : ""}</span>
          <button className="ghost" disabled={busy || (page + 1 >= pages && !more)} onClick={next}>{busy ? "Cargando…" : "Siguiente"}</button>
        </nav>
      )}
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
      {invite && <InviteDialog onClose={() => setInvite(false)} />}
    </div>
  );
}

function InviteDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState<Msg>(null);
  const [res, setRes] = useState<{ sent: boolean; hours: number; to: string } | null>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  async function send(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const r = await fetch("/api/admin/invitations", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok) return setMsg({ text: j?.error ?? "No se pudo crear la invitación.", bad: true });
    setRes({ sent: j.sent, hours: j.hours, to: email.trim() });
  }
  return (
    <dialog ref={ref} className="modal" aria-labelledby="inv-t" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="mbox inv">
        <button className="icon-btn mx" aria-label="Cerrar" onClick={() => ref.current?.close()}><Icon n="x" /></button>
        <header className="mhead left"><h2 id="inv-t">Invitar a alguien</h2><p>Recibirá un enlace para crear su cuenta con este correo.</p></header>
        {!res ? (
          <form className="mform" onSubmit={send}>
            <label className="fld">Correo<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus autoComplete="off" /></label>
            {msg && <p role="alert" className="note bad">{msg.text}</p>}
            <button className="btn lg" disabled={busy}>{busy ? "Enviando…" : "Enviar invitación"}</button>
          </form>
        ) : (
          <div className="mform">
            <p role="status" className={"note" + (res.sent ? "" : " bad")}>{res.sent
              ? <>Enviamos la invitación a <b className="brk">{res.to}</b>. El enlace vence en {res.hours} horas.</>
              : <>La invitación se creó, pero el correo a <b className="brk">{res.to}</b> no salió. Revisa la configuración de Brevo e inténtalo de nuevo.</>}</p>
            <div className="row-end wrap">
              <button className="ghost" onClick={() => { setRes(null); setEmail(""); }}>Invitar a otra persona</button>
              <button className="btn" onClick={() => ref.current?.close()}>Listo</button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
