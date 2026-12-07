import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { admin, emailOTP, username } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { pool } from "./db";
import { codeEmail, sendMail } from "./mail";
import { randomColor } from "./color";

const SEED = !!process.env.EDENIA_SEED;
const google = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } } : {};
const COPY: Record<string, [string, string]> = {
  "email-verification": ["Verifica tu correo", "Escribe este código en Edenia para activar tu cuenta."],
  "forget-password": ["Cambia tu contraseña", "Escribe este código en Edenia para crear tu nueva contraseña."],
  "sign-in": ["Tu código para entrar", "Escribe este código en Edenia para ingresar."],
};

export const auth = betterAuth({
  database: pool,
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: { enabled: true, minPasswordLength: 8, requireEmailVerification: true }, // hash scrypt gestionado por Better Auth
  socialProviders: google,
  plugins: [
    username(),
    admin({ bannedUserMessage: "Un administrador deshabilitó tu cuenta." }),
    emailOTP({
      otpLength: 6, expiresIn: 600, sendVerificationOnSignUp: true,
      async sendVerificationOTP({ email, otp, type }) {
        if (SEED) return;
        const [title, intro] = COPY[type] ?? COPY["email-verification"];
        await sendMail(email, `${otp} es tu código de Edenia`, codeEmail(title, intro, otp));
      },
    }),
    ...(SEED ? [] : [nextCookies()]),
  ],
  databaseHooks: {
    user: {
      create: {
        // Solo por invitación mientras invite_only esté activo (también aplica a Google).
        before: async (u) => {
          if (SEED) return;
          const s = await pool.query("select value from app_settings where key='invite_only'");
          if (s.rows[0] && s.rows[0].value === false) return;
          const ok = await pool.query("select 1 from invitations where email=$1 and accepted_at is null and expires_at>now()", [u.email]);
          if (!ok.rowCount) throw new APIError("FORBIDDEN", { message: "El registro está restringido a cuentas invitadas por el administrador." });
        },
        after: async (u) => {
          if (SEED) return;
          await pool.query("update invitations set accepted_at=now() where email=$1 and accepted_at is null", [u.email]);
          const un = (u as { username?: string | null }).username;
          // Con Google no hay usuario todavía: se pide en "Completa tu cuenta".
          if (un) await pool.query("insert into profiles (auth_user_id, username, display_name, avatar_color) values ($1,$2,$3,$4) on conflict do nothing", [u.id, un, u.name || un, randomColor()]);
        },
      },
    },
  },
});
