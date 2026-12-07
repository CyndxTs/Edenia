import "./fonts";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import AuthProvider from "@/components/AuthProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Backdrop from "@/components/Backdrop";
import { BASE } from "@/lib/theme";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "Edenia · tus proyectos, a la vista de todos", template: "%s · Edenia" },
  description: "Portafolios de proyectos web, móviles, de escritorio y de consola, en un solo enlace.",
};
export const viewport: Viewport = { themeColor: "#060b1a", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  const user = s ? { name: s.user.name, username: s.user.username ?? null, role: s.user.role ?? null } : null;
  return (
    <html lang="es">
      <body>
        <a className="skip" href="#contenido">Saltar al contenido</a>
        <Backdrop site bg={BASE.bg} accent={BASE.acc} />
        <AuthProvider>
          <Header initial={user} />
          <div className="page" id="contenido">{children}</div>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
