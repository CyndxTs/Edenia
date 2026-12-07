"use client";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import Mermaid from "./Mermaid";

// Como en GitHub: tablas, listas de tareas y tachado (GFM), el HTML que usan los README (centrado,
// tamaños de imagen, <picture>, <details>) y diagramas Mermaid. Todo pasa por el saneador:
// el HTML de un usuario no puede ejecutar scripts en el portafolio de otro.
const A = defaultSchema.attributes ?? {};
const schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "picture", "source", "video", "center"],
  attributes: {
    ...A,
    "*": [...(A["*"] ?? []), "align"],
    img: [...(A.img ?? []), "width", "height", "align"],
    source: ["srcSet", "media", "type"],
    video: ["src", "controls", "width", "height", "poster", "muted", "loop", "playsInline"],
    td: [...(A.td ?? []), "align", "colSpan", "rowSpan"],
    th: [...(A.th ?? []), "align", "colSpan", "rowSpan"],
  },
};

function Pre({ children }: { children?: ReactNode }) {
  const c = children as ReactElement<{ className?: string; children?: ReactNode }>;
  if (isValidElement(c) && /language-mermaid/.test(c.props.className ?? "")) return <Mermaid code={String(c.props.children ?? "").trim()} />;
  return <pre>{children}</pre>;
}

export default function Markdown({ md }: { md: string }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]}
        components={{ pre: Pre, a: ({ node: _n, ...p }) => <a {...p} target={p.href?.startsWith("#") ? undefined : "_blank"} rel="noreferrer" /> }}>
        {md}
      </ReactMarkdown>
    </div>
  );
}
