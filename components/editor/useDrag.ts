"use client";
import { useRef, useState } from "react";
import type { Drag } from "../pf/Canvas";
import type { Project, Section } from "@/services/types";

type Drop = { sid: string; pid?: string; after?: boolean } | null;

// Mantén presionado un proyecto (280 ms) para arrastrarlo, también a otra sección. Alt + flechas hace lo mismo con teclado.
export function useDrag(projects: Project[], sections: Section[], onChange: (p: Project[]) => void): Drag {
  const st = useRef({ id: "" as string | undefined, t: 0, x: 0, y: 0, active: false, ox: 0, oy: 0, ghost: null as HTMLElement | null });
  const [dragId, setDragId] = useState<string | null>(null);
  const [drop, setDrop] = useState<Drop>(null);
  const dropRef = useRef<Drop>(null); dropRef.current = drop;
  const latest = useRef({ projects, sections, onChange }); latest.current = { projects, sections, onChange };
  const justDragged = useRef(false);
  const noTouch = (e: TouchEvent) => e.preventDefault();

  function move(id: string, d: NonNullable<Drop>) {
    const { projects, onChange } = latest.current;
    const me = projects.find((p) => p.id === id);
    if (!me || d.pid === id) return;
    const rest = projects.filter((p) => p.id !== id);
    let idx: number;
    if (d.pid) { const i = rest.findIndex((p) => p.id === d.pid); idx = d.after ? i + 1 : i; }
    else { const last = rest.map((p) => p.section).lastIndexOf(d.sid); idx = last >= 0 ? last + 1 : rest.length; }
    rest.splice(idx, 0, { ...me, section: d.sid });
    onChange(rest);
  }
  function finish(apply: boolean) {
    const s = st.current;
    clearTimeout(s.t);
    if (s.active) {
      s.ghost?.remove(); s.ghost = null;
      document.removeEventListener("touchmove", noTouch);
      document.body.classList.remove("dragging-any");
      if (apply && dropRef.current && s.id) move(s.id, dropRef.current);
      justDragged.current = true; setTimeout(() => (justDragged.current = false), 60);
    }
    s.active = false; s.id = undefined; setDragId(null); setDrop(null);
  }
  function target(x: number, y: number) {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    const card = el?.closest<HTMLElement>("[data-pid]"), grid = el?.closest<HTMLElement>("[data-sid]");
    if (card && grid) {
      const r = card.getBoundingClientRect(), list = grid.classList.contains("list");
      const after = list ? y > r.top + r.height / 2 : x > r.left + r.width / 2;
      setDrop({ sid: grid.dataset.sid!, pid: card.dataset.pid!, after });
    } else if (grid) setDrop({ sid: grid.dataset.sid! });
  }
  function moveBy(p: Project, dir: -1 | 1) {
    const { projects, sections, onChange } = latest.current;
    const same = projects.filter((x) => x.section === p.section), i = same.findIndex((x) => x.id === p.id);
    const nb = same[i + dir];
    if (nb) return move(p.id, { sid: p.section, pid: nb.id, after: dir === 1 });
    const si = sections.findIndex((s) => s.id === p.section), ns = sections[si + dir];
    if (!ns) return;
    const there = projects.filter((x) => x.section === ns.id);
    if (dir === 1 && there[0]) move(p.id, { sid: ns.id, pid: there[0].id, after: false });
    else move(p.id, { sid: ns.id });
    void onChange;
  }

  return {
    bind: (p) => ({
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (e.button !== 0 || (e.target as HTMLElement).closest(".card-tools")) return;
        const s = st.current, el = e.currentTarget, pid = e.pointerId;
        s.id = p.id; s.x = e.clientX; s.y = e.clientY;
        s.t = window.setTimeout(() => {
          const r = el.getBoundingClientRect();
          s.active = true; s.ox = s.x - r.left; s.oy = s.y - r.top;
          const g = el.cloneNode(true) as HTMLElement;
          g.classList.add("drag-ghost");
          Object.assign(g.style, { width: r.width + "px", height: r.height + "px", transform: `translate(${r.left}px, ${r.top}px) scale(1.03)` });
          document.body.appendChild(g); s.ghost = g;
          try { el.setPointerCapture(pid); } catch {}
          document.addEventListener("touchmove", noTouch, { passive: false });
          document.body.classList.add("dragging-any");
          navigator.vibrate?.(12);
          setDragId(p.id);
        }, 280);
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        const s = st.current;
        if (s.id !== p.id) return;
        if (!s.active) { if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 8) { clearTimeout(s.t); s.id = undefined; } return; }
        s.ghost!.style.transform = `translate(${e.clientX - s.ox}px, ${e.clientY - s.oy}px) scale(1.03)`;
        target(e.clientX, e.clientY);
      },
      onPointerUp: () => finish(true),
      onPointerCancel: () => finish(false),
      onClickCapture: (e: React.MouseEvent) => { if (justDragged.current) { e.preventDefault(); e.stopPropagation(); } },
      onContextMenu: (e: React.MouseEvent) => { if (st.current.id) e.preventDefault(); },
    }),
    cardCls: (p) => (dragId === p.id ? "dragging" : drop?.pid === p.id ? (drop.after ? "drop-after" : "drop-before") : ""),
    gridCls: (sid) => (drop && !drop.pid && drop.sid === sid ? "drop-end" : ""),
    keys: (p) => (e) => {
      if (!e.altKey || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      moveBy(p, e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1);
      setTimeout(() => document.querySelector<HTMLElement>(`[data-pid="${p.id}"] .stretch-btn`)?.focus(), 0);
    },
  };
}
