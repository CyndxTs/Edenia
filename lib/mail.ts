const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function codeEmail(title: string, intro: string, code: string) {
  return `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;background:#0b1230;color:#e8ebff;border-radius:16px">
  <p style="margin:0 0 24px;font-weight:700;font-size:18px">Edenia</p>
  <h1 style="margin:0 0 8px;font-size:22px">${esc(title)}</h1>
  <p style="margin:0 0 24px;color:#b8bfe8">${esc(intro)}</p>
  <p style="margin:0 0 24px;font-size:34px;letter-spacing:10px;font-weight:700">${esc(code)}</p>
  <p style="margin:0;color:#8f97c7;font-size:13px">Vence en 10 minutos. Si no lo pediste, ignora este correo.</p></div>`;
}

export async function sendMail(to: string, subject: string, html: string) {
  // En desarrollo sin Brevo, el correo se muestra en la consola del servidor (códigos y enlaces incluidos).
  if (!process.env.BREVO_API_KEY && process.env.NODE_ENV !== "production") {
    console.info(`[correo de prueba] para ${to} · ${subject}\n${html.replace(/<a [^>]*href="([^"]+)"[^>]*>/g, " $1 ").replace(/&amp;/g, "&").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}`);
    return;
  }
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY ?? "", "content-type": "application/json" },
    body: JSON.stringify({ sender: { email: process.env.BREVO_SENDER_EMAIL, name: process.env.BREVO_SENDER_NAME || "Edenia" }, to: [{ email: to }], subject, htmlContent: html }),
  });
  if (!r.ok) throw new Error("Brevo respondió " + r.status);
}
