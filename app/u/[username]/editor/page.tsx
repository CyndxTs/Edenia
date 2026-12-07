import { notFound } from "next/navigation";
import Editor from "@/components/editor/Editor";
import { getSession } from "@/lib/session";
import { stable } from "@/lib/stable";
import { contentOf, loadDraft, profileByUsername } from "@/services/portfolio";
import { getSettings } from "@/services/settings";
import { getCatalog } from "@/services/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "Editor" };

// Solo el dueño. Para cualquier otro responde 404 sin cambiar la URL.
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const u = decodeURIComponent((await params).username).replace(/^@/, "").toLowerCase();
  const [row, s] = await Promise.all([profileByUsername(u), getSession()]);
  if (!row || !s || s.user.id !== row.auth_user_id || row.role === "admin" || row.banned) notFound();
  const [draft, cfg, catalog] = await Promise.all([loadDraft(row), getSettings(), getCatalog()]);
  const pending = !row.is_published || stable(row.published_data) !== stable(contentOf(draft));
  return (
    <Editor data={draft} owner={{ published: row.is_published, pending, active: row.is_active }} catalog={catalog}
      limits={{ projects: cfg.max_projects, sections: cfg.max_sections, tech: cfg.max_technologies, langs: cfg.max_languages }} />
  );
}
