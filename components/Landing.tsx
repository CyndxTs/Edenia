"use client";
import type { CSSProperties } from "react";
import SearchBar from "./SearchBar";
import { useAuth } from "./AuthProvider";

const Bar = ({ w = "100%", h = 8 }: { w?: string; h?: number }) => <i className="bar" style={{ width: w, height: h }} />;
const MockProfile = () => (
  <div className="mk mk-a">
    <div className="mside"><i className="dot" /><Bar w="70%" h={10} /><Bar /><Bar w="85%" /><Bar w="60%" /></div>
    <div className="mgrid">{[0, 1, 2, 3].map((n) => <div className="mcard" key={n}><i className="mshot" style={{ filter: `hue-rotate(${n * 35}deg)` }} /><Bar w="60%" /><Bar w="90%" h={6} /></div>)}</div>
  </div>
);
const MockProject = () => (
  <div className="mk mk-b"><i className="mhero" /><Bar w="45%" h={14} /><div className="mlines"><Bar /><Bar w="92%" /><Bar w="75%" /></div><div className="chipsr"><i /><i /><i /></div></div>
);
const MockEditor = () => (
  <div className="mk mk-c">
    {[70, 40, 85, 55].map((v) => <div className="mrow" key={v}><Bar w="26%" /><i className="trk"><i style={{ width: v + "%" }} /></i></div>)}
    <div className="sw4">{["#6d4dff", "#38bdf8", "#a78bfa", "#f472b6"].map((c) => <i key={c} style={{ background: c }} />)}</div>
  </div>
);
const SLABS = [{ c: "#6d4dff", el: <MockProfile /> }, { c: "#a78bfa", el: <MockProject /> }, { c: "#38bdf8", el: <MockEditor /> }];

const KINDS = [
  { t: "Web", d: "Hasta tres rutas del sitio en vista previa, su enlace directo y su repositorio.", v: (
    <div className="viz viz-web"><div className="chrome"><i /><i /><i /><span /></div><div className="vb"><span className="vh" /><span /><span /><span className="vs" /></div></div>) },
  { t: "Móvil", d: "Su README, su repositorio y el enlace a la versión que se instala.", v: (
    <div className="viz viz-mob"><div className="phone"><i className="notch" /><span className="vh" /><span /><span /><span className="vs" /></div></div>) },
  { t: "Escritorio", d: "Cómo se ve, qué hace y desde dónde descargarlo.", v: (
    <div className="viz viz-desk"><div className="win"><div className="tb"><i /><i /><i /></div><div className="wb"><div className="ws" /><div className="wm"><span /><span /><span className="vs" /></div></div></div></div>) },
  { t: "Consola", d: "Instalación, comandos y dependencias, explicados en su README.", v: (
    <div className="viz viz-cli"><pre>{"$ npm i -g mi-cli\n+ mi-cli@1.2.0\n$ mi-cli --help"}<span className="caret" /></pre></div>) },
];

export default function Landing() {
  const { open } = useAuth();
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Tus proyectos, a la vista de todos.</h1>
          <p className="lead">Web, móvil, escritorio o consola: cada app con su vista previa, su sitio y su código, reunidos en un solo enlace.</p>
          <SearchBar size="lg" />
          <p className="hero-alt">¿Te invitaron? <button className="link" onClick={() => open("signup")}>Crea tu portafolio</button></p>
        </div>
        <div className="stage" aria-hidden
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style;
            s.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
            s.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
          }}
          onPointerLeave={(e) => { e.currentTarget.style.setProperty("--px", "0"); e.currentTarget.style.setProperty("--py", "0"); }}>
          <div className="rig">
            {SLABS.map((s, i) => (
              <figure className="slab" key={i} style={{ "--i": i, "--c": s.c } as CSSProperties}>
                {s.el}
                <i className="slab-img" style={{ backgroundImage: `url(/assets/landing/slab-${i + 1}.png)` }} />
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="sec how">
        <div className="sec-in">
          <h2>De la invitación a tu enlace público</h2>
          <ol className="steps">
            <li><span className="num" aria-hidden>1</span><h3>Recibe tu invitación</h3><p>Por ahora las cuentas son por invitación. Te llega un correo y eliges tu nombre de usuario.</p></li>
            <li><span className="num" aria-hidden>2</span><h3>Arma tu portafolio</h3><p>Tu presentación a un lado y tus proyectos al otro, en secciones, con los colores y la tipografía que elijas.</p></li>
            <li><span className="num" aria-hidden>3</span><h3>Publica y comparte</h3><p>Hasta que publiques, nadie te encuentra. Al publicar apareces en el buscador y tu enlace queda listo.</p></li>
          </ol>
        </div>
      </section>

      <section className="sec kinds">
        <div className="sec-in">
          <h2>Cada proyecto se muestra como es</h2>
          <div className="kgrid">
            {KINDS.map((k) => <article key={k.t} className="kcard">{k.v}<h3>{k.t}</h3><p>{k.d}</p></article>)}
          </div>
        </div>
      </section>

      <section className="sec cta">
        <div className="sec-in">
          <h2>Tu portafolio puede estar listo hoy.</h2>
          <p className="lead">Si recibiste una invitación, crea tu cuenta con ese correo y publica cuando quieras.</p>
          <div className="cta-row">
            <button className="btn lg" onClick={() => open("signup")}>Crear cuenta</button>
            <button className="ghost lg" onClick={() => open("login")}>Ya tengo cuenta</button>
          </div>
        </div>
      </section>
    </>
  );
}
