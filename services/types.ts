export type Layout = "grid" | "list" | "featured";
export type Section = { id: string; name: string; color: string; layout?: Layout };
export type Project = {
  id: string; name: string; desc: string; readme: string;
  platform: "web" | "mobile" | "desktop" | "cli"; runtime: "cloud" | "on_device";
  section: string; accent: string; tech: string[];
  repo?: string; live?: string; cover?: string; icon?: string; font?: string;
  previewPaths?: string[]; iconMode?: "auto" | "none"; palette?: string[];
};
export type User = {
  username: string; name: string; headline: string; bio: string; location: string; avatar?: string;
  skills: string[]; links: { label: string; url: string }[]; sections: Section[]; projects: Project[];
};
