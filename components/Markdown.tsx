import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
// README saneado: el HTML de un usuario no puede ejecutar scripts en el portafolio de otro.
export default function Markdown({ md }: { md: string }) {
  return <div className="md"><ReactMarkdown rehypePlugins={[rehypeSanitize]}>{md}</ReactMarkdown></div>;
}
