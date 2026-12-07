// Reglas del nombre de usuario (también se usan en el navegador para avisar mientras escribes).
export const USERNAME_MAX = 20;
export function usernameRule(u: string): string | null {
  if (u.length < 3) return "Usa al menos 3 caracteres.";
  if (u.length > USERNAME_MAX) return `Usa como máximo ${USERNAME_MAX} caracteres.`;
  if (!/^[a-z0-9_]+$/.test(u)) return "Solo minúsculas, números y guion bajo, sin espacios.";
  if (!/[a-z]/.test(u)) return "Debe tener al menos una letra; no puede ser solo números.";
  if (/^_|_$/.test(u) || u.includes("__")) return "No empieces ni termines con guion bajo, ni uses dos seguidos.";
  return null;
}
export const cleanUsername = (v: string) => v.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "").slice(0, USERNAME_MAX);
