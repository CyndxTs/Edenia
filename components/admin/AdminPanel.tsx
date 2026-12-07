"use client";
import { useState } from "react";
import Icon from "../Icon";
import SettingsTab from "./SettingsTab";
import UsersTab from "./UsersTab";
import type { Settings } from "@/services/settings-def";
import type { AdminUser } from "@/services/admin";

type Tab = "parametros" | "usuarios";
export default function AdminPanel({ meId, settings, users, tab: initial }: { meId: string; settings: Settings; users: { items: AdminUser[]; hasMore: boolean }; tab: Tab }) {
  const [tab, setTab] = useState<Tab>(initial), [cfg, setCfg] = useState(settings);
  const go = (t: Tab) => { setTab(t); history.replaceState(null, "", t === "usuarios" ? "?tab=usuarios" : location.pathname); };
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Secciones de administración">
        <button role="tab" id="t-par" aria-controls="p-par" aria-selected={tab === "parametros"} onClick={() => go("parametros")}><Icon n="settings" s={17} />Parámetros</button>
        <button role="tab" id="t-usu" aria-controls="p-usu" aria-selected={tab === "usuarios"} onClick={() => go("usuarios")}><Icon n="users" s={17} />Usuarios</button>
      </div>
      {/* Ambas pestañas quedan montadas: cambiar de pestaña no pierde ediciones ni páginas cargadas. */}
      <section role="tabpanel" id="p-par" aria-labelledby="t-par" hidden={tab !== "parametros"}><SettingsTab initial={settings} onSaved={setCfg} /></section>
      <section role="tabpanel" id="p-usu" aria-labelledby="t-usu" hidden={tab !== "usuarios"}><UsersTab meId={meId} initial={users} canInvite={cfg.send_invitations} /></section>
    </>
  );
}
