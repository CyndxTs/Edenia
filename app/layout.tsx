import "./fonts";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import AuthProvider from "@/components/AuthProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: { default: "Edenia · tus proyectos, a la vista de todos", template: "%s · Edenia" },
  description: "Portafolios de proyectos web, móviles, de escritorio y de consola, en un solo enlace.",
};
export const viewport: Viewport = { themeColor: "#060b1a", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <a className="skip" href="#contenido">Saltar al contenido</a>
        <div className="bg" aria-hidden><i /><i /><i /></div>
        <AuthProvider>
          <Header />
          <div className="page" id="contenido">{children}</div>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
