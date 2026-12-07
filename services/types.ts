import type { Border, Fill, Theme } from "@/lib/theme";
export type Platform = "web" | "mobile" | "desktop" | "cli";
export type Layout = "grid" | "list" | "featured";
// title/dcolor ausentes = usan el color de texto y el acento del tema.
export type Section = { id: string; name: string; layout: Layout; font?: string; title?: Fill; divider: boolean; dcolor?: string };
export type Media = { kind: "image" | "video"; url: string };
export type CardStyle = { fill: "solid" | "gradient" | "image"; c1: string; c2: string; ang: number; image?: string; border: Border; bfill: "solid" | "gradient"; b1: string; b2: string };
export type Project = {
  id: string; slug: string; name: string; desc: string; readme: string; readmeSource?: string;
  platforms: Platform[]; tech: string[]; langs: string[]; section: string;
  repo?: string; live?: string; previewPaths: string[]; media: Media[];
  iconMode: "auto" | "none"; icon?: string; palette: string[]; accent: string; font?: string; card?: CardStyle; cover?: string;
};
export type App = "github" | "linkedin" | "youtube" | "instagram";
export type Link = { app: App; user: string };
export type Portfolio = {
  username: string; name: string; headline: string; bio: string; avatar?: string; avatarColor: string;
  links: Link[]; theme: Partial<Theme>; sections: Section[]; projects: Project[];
};
export type Hit = { username: string; name: string; headline: string; avatar?: string; avatarColor: string; projects: number };
export type OwnerState = { published: boolean; pending: boolean; active: boolean };
export type Limits = { projects: number; sections: number; tech: number; langs: number };
export const PLATFORM: Record<Platform, string> = { web: "Web", mobile: "Móvil", desktop: "Escritorio", cli: "Consola" };
export const LAYOUTS: Record<Layout, string> = { grid: "Cuadrícula", list: "Lista", featured: "Destacado" };
export const APPS: Record<App, { label: string; url: (u: string) => string; color: string }> = {
  github: { label: "GitHub", url: (u) => `https://github.com/${u}`, color: "#e6edf3" },
  linkedin: { label: "LinkedIn", url: (u) => `https://www.linkedin.com/in/${u}`, color: "#0a66c2" },
  youtube: { label: "YouTube", url: (u) => `https://www.youtube.com/@${u}`, color: "#ff0033" },
  instagram: { label: "Instagram", url: (u) => `https://www.instagram.com/${u}`, color: "#e1306c" },
};
export const HEADLINE_MAX = 40;
export const BIO_MAX = 600;
export const MEDIA_MAX = 3;
