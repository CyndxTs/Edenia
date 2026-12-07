export const metadata = { title: "Términos y condiciones" };
// Correo público de contacto (no el remitente de Brevo, que es configuración privada).
const contact = () => (process.env.NEXT_PUBLIC_CONTACT_EMAIL ? `Escríbenos a ${process.env.NEXT_PUBLIC_CONTACT_EMAIL}.` : "Usa el correo de contacto del administrador del sitio.");
export default function P() {
  return (
    <main className="narrow legal">
      <h1>Términos y condiciones</h1>
      <p className="lead">Última actualización: 6 de diciembre de 2026. Texto base para esta etapa del servicio; revísalo con asesoría legal antes de abrirlo al público.</p>
      <h2>1. El servicio</h2>
      <p>Edenia permite crear un portafolio público de proyectos: perfil, secciones, proyectos con vista previa, enlaces y descripciones. Podemos cambiar o suspender funciones del servicio.</p>
      <h2>2. Cuentas</h2>
      <p>Mientras el registro esté restringido, solo pueden crear cuenta las personas invitadas por el administrador. Eres responsable de la confidencialidad de tu contraseña y de lo que ocurra con tu cuenta. Debes usar un correo válido que te pertenezca.</p>
      <h2>3. Tu contenido</h2>
      <p>Conservas los derechos sobre lo que publicas. Nos autorizas a mostrarlo públicamente cuando publiques tu portafolio, y solo con ese fin. Declaras que tienes derecho a publicarlo y que no infringe derechos de terceros.</p>
      <h2>4. Uso aceptable</h2>
      <p>No puedes publicar contenido ilegal, engañoso u ofensivo, ni que vulnere derechos de otras personas. Tampoco puedes intentar acceder a cuentas ajenas, saturar el servicio o abusar de sus funciones automáticas.</p>
      <h2>5. Publicación y búsqueda</h2>
      <p>Tu portafolio no aparece en el buscador ni es visible para otras personas hasta que lo publiques. Cada vez que publicas, la versión pública se reemplaza por la nueva.</p>
      <h2>6. Suspensión y cierre</h2>
      <p>Puedes deshabilitar tu cuenta cuando quieras desde «Mi cuenta». Podemos suspender cuentas que incumplan estos términos.</p>
      <h2>7. Responsabilidad</h2>
      <p>El servicio se ofrece tal como está, sin garantía de disponibilidad continua. No respondemos por el contenido de los proyectos ni de los sitios enlazados por los usuarios.</p>
      <h2>8. Cambios</h2>
      <p>Podemos actualizar estos términos. Los cambios importantes se avisarán en el sitio o por correo.</p>
      <h2>9. Contacto</h2>
      <p>{contact()}</p>
    </main>
  );
}
