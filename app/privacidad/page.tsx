export const metadata = { title: "Política de privacidad" };
// Correo público de contacto (no el remitente de Brevo, que es configuración privada).
const contact = () => (process.env.NEXT_PUBLIC_CONTACT_EMAIL ? `Escríbenos a ${process.env.NEXT_PUBLIC_CONTACT_EMAIL}.` : "Usa el correo de contacto del administrador del sitio.");
export default function P() {
  return (
    <main className="narrow legal">
      <h1>Política de privacidad</h1>
      <p className="lead">Última actualización: 6 de diciembre de 2026. Texto base; revísalo con asesoría legal, en especial frente a la Ley N.° 29733 de Protección de Datos Personales del Perú.</p>
      <h2>Qué datos tratamos</h2>
      <p>Tu correo, nombre de usuario, nombre, contraseña (guardada solo como hash), foto de perfil si la subes y el contenido de tu portafolio. Si ingresas con Google, recibimos el nombre y el correo de esa cuenta. También guardamos los datos técnicos de la sesión necesarios para mantenerte conectado.</p>
      <h2>Para qué los usamos</h2>
      <p>Para crear y proteger tu cuenta, enviarte códigos de verificación e invitaciones, mostrar tu portafolio cuando lo publiques y permitir que te encuentren en el buscador. No vendemos tus datos.</p>
      <h2>Qué es público</h2>
      <p>Solo lo que está en tu portafolio publicado: nombre público, usuario, foto, descripción, enlaces, secciones y proyectos. Tu correo y los datos de tu cuenta no se muestran.</p>
      <h2>Con quién se comparten</h2>
      <p>Con los proveedores que hacen funcionar el servicio: alojamiento del sitio (Netlify), base de datos y archivos (Neon), envío de correos (Brevo) e inicio de sesión (Google). Algunos tienen servidores fuera del Perú.</p>
      <h2>Cuánto tiempo los conservamos</h2>
      <p>Mientras tu cuenta exista. Si la deshabilitas, tu portafolio deja de ser público y puedes reactivarla después.</p>
      <h2>Tus derechos</h2>
      <p>Puedes pedir acceso, rectificación, cancelación u oposición sobre tus datos. Los datos de tu cuenta se editan desde «Mi cuenta».</p>
      <h2>Contacto</h2>
      <p>{contact()}</p>
    </main>
  );
}
