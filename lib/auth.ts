import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { admin, username } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { pool } from "./db";

const google = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } } : {};

export const auth = betterAuth({
  database: pool,
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: { enabled: true, minPasswordLength: 8 }, // contraseñas con hash (scrypt) gestionado por Better Auth
  socialProviders: google,
  plugins: [username(), admin(), ...(process.env.EDENIA_SEED ? [] : [nextCookies()])],
  databaseHooks: { user: { create: {
    // Registro solo por invitación mientras el parámetro invite_only esté activo (aplica también a Google).
    before: async (u) => {
      if (process.env.EDENIA_SEED) return;
      const s = await pool.query("select value from app_settings where key='invite_only'");
      if (s.rows[0]?.value === false) return;
      const ok = await pool.query("select 1 from invitations where email=$1 and accepted_at is null and expires_at>now()", [u.email]);
      if (!ok.rowCount) throw new APIError("FORBIDDEN", { message: "El registro está restringido a cuentas invitadas por el administrador." });
    },
    after: async (u) => { await pool.query("update invitations set accepted_at=now() where email=$1 and accepted_at is null", [u.email]); },
  } } },
});
