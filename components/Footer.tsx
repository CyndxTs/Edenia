import Logo from "./Logo";
export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <span className="brand sm"><Logo size={20} />Edenia</span>
        <nav aria-label="Legal"><a href="/terminos">Términos y condiciones</a><a href="/privacidad">Privacidad</a></nav>
      </div>
    </footer>
  );
}
