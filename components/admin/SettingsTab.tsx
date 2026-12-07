"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "../Icon";
import { stable } from "@/lib/stable";
import { GROUPS, SETTINGS, type SettingKey, type Settings } from "@/services/settings-def";

type Def = { group: string; label: string; kind: string; options?: readonly number[]; unit?: string; help: string };
const DEFS = SETTINGS as unknown as Record<SettingKey, Def>;
const KEYS = Object.keys(SETTINGS) as SettingKey[];
const fmt = (k: SettingKey, v: unknown) => (DEFS[k].kind === "bool" ? (v ? "Activado" : "Desactivado") : `${v}${DEFS[k].unit ? " " + DEFS[k].unit : ""}`);
type Msg = { text: string; bad?: boolean } | null;

export default function SettingsTab({ initial, onSaved }: { initial: Settings; onSaved?: (s: Settings) => void }) {
  const [base, setBase0] = useState<Settings>(initial);
  const setBase = (s: Settings) => { setBase0(s); onSaved?.(s); };   // lo último leído del servidor
  const [draft, setDraft] = useState<Settings>(initial); // lo que el admin está editando
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const diff = KEYS.filter((k) => stable(base[k]) !== stable(draft[k]));
  const set = (k: SettingKey, v: unknown) => { setMsg(null); setDraft((d) => ({ ...d, [k]: v })); };

  useEffect(() => {
    if (!diff.length) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", h);
    return () => removeEventListener("beforeunload", h);
  }, [diff.length]);

  async function save() {
    ref.current?.close(); setBusy(true);
    const changes = Object.fromEntries(diff.map((k) => [k, { from: base[k], to: draft[k] }]));
    const r = await fetch("/api/admin/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ changes }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (r?.status === 409 && j?.conflicts) {
      // Otro admin cambió esas claves: se toma su valor como base y se conserva lo que este admin eligió.
      const next = { ...base };
      for (const c of j.conflicts as { key: SettingKey; current: unknown }[]) (next as Record<string, unknown>)[c.key] = c.current;
      setBase(next);
      const names = (j.conflicts as { key: SettingKey; current: unknown }[]).map((c) => `«${DEFS[c.key].label}» (ahora ${fmt(c.key, c.current)})`).join(", ");
      return setMsg({ text: `Otro administrador cambió ${names} mientras editabas. No se guardó nada: revisa y vuelve a guardar.`, bad: true });
    }
    if (!r?.ok) return setMsg({ text: j?.error ?? "No se pudieron guardar los parámetros.", bad: true });
    setBase(j.values); setDraft(j.values); // también trae lo que otros admins cambiaron en claves que no tocaste
    setMsg({ text: diff.length === 1 ? "Parámetro guardado." : `${diff.length} parámetros guardados.` });
  }

  return (
    <div className="settings">
      {Object.entries(GROUPS).map(([g, title]) => (
        <details key={g} className="grp" open>
          <summary><span>{title}</span><Icon n="down" s={16} /></summary>
          <div className="grp-body">
            {KEYS.filter((k) => DEFS[k].group === g).map((k) => {
              const d = DEFS[k], changed = diff.includes(k);
              return (
                <div className={"param" + (changed ? " changed" : "")} key={k}>
                  <div className="param-t"><span className="param-l" id={"lbl-" + k}>{d.label}{changed && <i className="dotc" title="Sin guardar" />}</span><span className="param-h">{d.help}</span></div>
                  {d.kind === "bool"
                    ? <span className="switch"><input type="checkbox" aria-labelledby={"lbl-" + k} checked={!!draft[k]} onChange={(e) => set(k, e.target.checked)} /><i /></span>
                    : <div className="seg" role="radiogroup" aria-labelledby={"lbl-" + k}>
                        {d.options!.map((o) => <button key={o} role="radio" aria-checked={draft[k] === o} aria-selected={draft[k] === o} onClick={() => set(k, o)}>{o}{d.unit ? " " + d.unit : ""}</button>)}
                      </div>}
                </div>
              );
            })}
          </div>
        </details>
      ))}
      <div className="savebar">
        {msg ? <p role={msg.bad ? "alert" : "status"} className={"note" + (msg.bad ? " bad" : "")}>{msg.text}</p>
          : <span className="hint">{diff.length ? `${diff.length} ${diff.length === 1 ? "cambio sin guardar" : "cambios sin guardar"}` : "Sin cambios"}</span>}
        <div className="row-end">
          <button className="ghost" disabled={!diff.length || busy} onClick={() => { setDraft(base); setMsg(null); }}>Descartar</button>
          <button className="btn" disabled={!diff.length || busy} onClick={() => ref.current?.showModal()}>{busy ? "Guardando…" : "Guardar cambios"}</button>
        </div>
      </div>

      <dialog ref={ref} className="modal" aria-labelledby="sv-t" onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <div className="mbox mid">
          <h2 id="sv-t">¿Guardar estos cambios?</h2>
          <p className="hint">Solo se guardan estos parámetros. Los demás quedan como están, aunque otro administrador los haya cambiado.</p>
          <table className="diff">
            <thead><tr><th>Parámetro</th><th>Antes</th><th>Después</th></tr></thead>
            <tbody>{diff.map((k) => <tr key={k}><td>{DEFS[k].label}</td><td className="old">{fmt(k, base[k])}</td><td className="new">{fmt(k, draft[k])}</td></tr>)}</tbody>
          </table>
          <div className="row-end">
            <button className="ghost" autoFocus onClick={() => ref.current?.close()}>Seguir editando</button>
            <button className="btn" onClick={save}>Guardar cambios</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
