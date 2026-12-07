import type { Theme } from "@/lib/theme";
export type Platform = "web" | "mobile" | "desktop" | "cli";
export type Runtime = "cloud" | "on_device";
export type Layout = "grid" | "list" | "featured";
export type Section = { id: string; name: string; color: string; layout: Layout; font?: string };
export type Project = {
  id: string; slug: string; name: string; desc: string; readme: string; readmeSource?: string;
  platform: Platform; runtime: Runtime; section: string; accent: string; tech: string[];
  repo?: string; live?: string; font?: string; previewPaths: string[]; iconMode: "auto" | "none"; palette: string[];
  cover?: string; icon?: string;
};
export type Link = { label: string; url: string };
export type Portfolio = {
  username: string; name: string; headline: string; bio: string; location: string;
  avatar?: string; avatarColor: string; skills: string[]; links: Link[]; openToWork: boolean;
  theme: Partial<Theme>; sections: Section[]; projects: Project[];
};
export type Hit = { username: string; name: string; headline: string; avatar?: string; avatarColor: string };
export type OwnerState = { published: boolean; pending: boolean; active: boolean };
export const PLATFORM: Record<Platform, string> = { web: "Web", mobile: "Móvil", desktop: "Escritorio", cli: "Consola" };
export const RUNTIME: Record<Runtime, string> = { cloud: "En la nube", on_device: "En el dispositivo" };
export const LAYOUTS: Record<Layout, string> = { grid: "Cuadrícula", list: "Lista", featured: "Destacado" };
