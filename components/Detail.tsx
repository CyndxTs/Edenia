"use client";
import { useEffect, useState, type CSSProperties } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import ProjIcon from "./ProjIcon";
import { previewOf } from "@/services/users.service";
import { applyTheme, loadState } from "@/lib/store";
import type { Project, User } from "@/services/types";
const TAGS = { web: "Web", mobile: "Móvil", desktop: "Escritorio", cli: "Consola" };
export default function Detail({ user, project }: { user: User; project: Project }) {
  const [p, setP] = useState(project);
  useEffect(() => {
    const st = loadState(user); applyTheme(st.s);
    setP({ ...project, ...(st.projs.find((x) => x.id === project.id) ?? {}) });
  }, [user, project]);
  return (
    <main className="detail" style={{ "--c": p.accent } as CSSProperties}>
      <a href={"/@" + user.username}>Volver a {user.name}</a>
      <h1 style={p.font ? { fontFamily: `"${p.font}"` } : undefined}><ProjIcon p={p} size={40} />{p.name}</h1>
      <p>{p.platform && <span className="tag">{TAGS[p.platform]}</span>}<span className="tag">{p.runtime === "cloud" ? "En la nube" : "En el dispositivo"}</span>{p.tech.map((t) => <span className="tag" key={t}>{t}</span>)}</p>
      <p className="mut lead">{p.desc}</p>
      <p>{p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer">Ver demo</a>}{p.repo && <a href={p.repo} target="_blank" rel="noreferrer">Código fuente</a>}</p>
      <div className="shot big"><img src={previewOf(p)} alt={"Vista previa de " + p.name} /></div>
      <article className="md"><ReactMarkdown rehypePlugins={[rehypeSanitize]}>{p.readme}</ReactMarkdown></article>
    </main>
  );
}
