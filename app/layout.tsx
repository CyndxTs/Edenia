import "./globals.css";
export const metadata = { title: "Edenia · tus proyectos, a la vista" };
export default function L({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body><div className="bg" aria-hidden><i /><i /><i /></div>{children}</body></html>;
}
