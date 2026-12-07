import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { hasPassword } from "@/services/accounts";

// Crear contraseña para cuentas que entraron solo con Google.
export async function POST(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  if (await hasPassword(s.user.id)) return NextResponse.json({ error: "Tu cuenta ya tiene contraseña." }, { status: 409 });
  const pw = String((await req.json().catch(() => ({})))?.password ?? "");
  if (pw.length < 8) return NextResponse.json({ error: "Usa al menos 8 caracteres." }, { status: 400 });
  try {
    await auth.api.setPassword({ body: { newPassword: pw }, headers: await headers() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "No se pudo crear la contraseña." }, { status: 500 });
  }
}
