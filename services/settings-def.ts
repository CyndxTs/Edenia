// Definición pura de los parámetros: se usa en el navegador y en el servidor.
export const SETTINGS = {
  invite_only: { group: "registro", label: "Solo por invitación", kind: "bool", def: true, help: "Solo pueden registrarse los correos invitados por un administrador." },
  send_invitations: { group: "registro", label: "Enviar enlaces de invitación", kind: "bool", def: true, help: "Permite que los administradores inviten por correo. Funciona aunque el registro esté abierto." },
  invitation_hours: { group: "registro", label: "Vigencia de las invitaciones", kind: "choice", def: 24, options: [12, 24, 36, 48], unit: "h", help: "Cuánto tiempo sirve el enlace que llega al correo." },
  max_projects: { group: "limites", label: "Proyectos por usuario", kind: "choice", def: 15, options: [5, 10, 15, 20], help: "Quien ya tenga más los conserva, pero no puede agregar otros." },
  max_sections: { group: "limites", label: "Secciones por usuario", kind: "choice", def: 10, options: [5, 10], help: "Quien ya tenga más las conserva, pero no puede agregar otras." },
  max_technologies: { group: "limites", label: "Tecnologías por proyecto", kind: "choice", def: 5, options: [1, 3, 5], help: "Frameworks, bases de datos y servicios que se pueden marcar en cada proyecto." },
  max_languages: { group: "limites", label: "Lenguajes por proyecto", kind: "choice", def: 5, options: [1, 3, 5], help: "Lenguajes de programación que se pueden marcar en cada proyecto." },
} as const;
export type SettingKey = keyof typeof SETTINGS;
export type Settings = { invite_only: boolean; send_invitations: boolean; invitation_hours: number; max_projects: number; max_sections: number; max_technologies: number; max_languages: number };
export const GROUPS = { registro: "Registro y acceso", limites: "Límites de contenido" } as const;
export const DEFAULTS = Object.fromEntries(Object.entries(SETTINGS).map(([k, v]) => [k, v.def])) as Settings;

export function validSetting(k: string, v: unknown): boolean {
  const d = (SETTINGS as Record<string, { kind: string; options?: readonly number[] }>)[k];
  if (!d) return false;
  return d.kind === "bool" ? typeof v === "boolean" : !!d.options?.includes(v as number);
}
