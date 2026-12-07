// BORRA TODA LA BASE y la recrea: Better Auth + tablas de Edenia + cuentas iniciales. Uso: npm run seed
import { readFileSync } from "node:fs";

const ACCOUNTS = [
  // Cuenta de administración aparte: no tiene portafolio.
  { email: "administrador@edenia.com", username: "administrador", name: "Administrador", password: "12345678", role: "admin", profile: false },
  // Portafolio vacío y sin publicar: se publica desde el editor.
  { email: "cdxts.v1@gmail.com", username: "cyndxts", name: "CyndxTs", password: "12345678", role: "user", profile: true },
];

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("El seed está bloqueado en producción.");
  process.env.EDENIA_SEED = "1";
  const { pool } = await import("../lib/db");
  const { auth } = await import("../lib/auth");
  const { getMigrations } = await import("better-auth/db/migration");
  const { randomColor } = await import("../lib/color");

  await pool.query("drop schema public cascade; create schema public;");
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  await pool.query(readFileSync("db/schema.sql", "utf8"));

  for (const a of ACCOUNTS) {
    const r = await auth.api.signUpEmail({ body: { email: a.email, password: a.password, name: a.name, username: a.username } });
    await pool.query(`update "user" set role=$1, "emailVerified"=true where id=$2`, [a.role, r.user.id]);
    if (a.profile) await pool.query("insert into profiles (auth_user_id, username, display_name, avatar_color) values ($1,$2,$3,$4)", [r.user.id, a.username, a.name, randomColor()]);
    console.log("creada:", a.email, `(${a.role})`);
  }
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
