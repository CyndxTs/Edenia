// BORRA TODA LA BASE y la recrea: Better Auth + tablas de Edenia + cuentas iniciales. Uso: npm run seed
import { readFileSync } from "node:fs";

const ACCOUNTS = [
  // cuenta de administración, separada: no tiene portafolio
  { email: "administrador@edenia.com", username: "administrador", name: "Administrador", password: "12345678", role: "admin", profile: false },
  { email: "cdxts.v1@gmail.com", username: "cyndxts", name: "CyndxTs", password: "12345678", role: "user", profile: true },
];

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("El seed está bloqueado en producción.");
  process.env.EDENIA_SEED = "1"; // sin invitación ni cookies de Next durante el seed
  const { pool } = await import("../lib/db");
  const { auth } = await import("../lib/auth");
  const { getMigrations } = await import("better-auth/db/migration");

  await pool.query("drop schema public cascade; create schema public;");
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  await pool.query(readFileSync("db/schema.sql", "utf8"));

  for (const a of ACCOUNTS) {
    const r = await auth.api.signUpEmail({ body: { email: a.email, password: a.password, name: a.name, username: a.username } });
    await pool.query(`update "user" set role=$1, "emailVerified"=true where id=$2`, [a.role, r.user.id]);
    if (a.profile) await pool.query("insert into profiles (auth_user_id, username, display_name) values ($1,$2,$3)", [r.user.id, a.username, a.name]);
    console.log("creada:", a.email, `(${a.role})`);
  }
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
