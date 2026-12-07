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

const STEPS = [
  { t: "Crea tu cuenta", d: "Con tu correo o con Google. Eliges tu @usuario y listo.", c: "#a78bfa" },
  { t: "Arma tu portafolio", d: "Tu presentación a un lado y tus proyectos al otro, con los colores, fondos y fuentes que quieras.", c: "#38bdf8" },
  { t: "Publica y comparte", d: "Nadie lo ve hasta que publicas. Después apareces en el buscador y tu enlace queda listo.", c: "#f472b6" },
];

const KINDS = [
  { t: "Web", v: (
    <div className="viz viz-web"><div className="chrome"><i /><i /><i /><span /></div><div className="vb"><span className="vh" /><span /><span /><span className="vs" /></div></div>) },
  { t: "Móvil", v: (
    <div className="viz viz-mob"><div className="phone"><i className="notch" /><span className="vh" /><span /><span /><span className="vs" /></div></div>) },
  { t: "Escritorio", v: (
    <div className="viz viz-desk"><div className="win"><div className="tb"><i /><i /><i /></div><div className="wb"><div className="ws" /><div className="wm"><span /><span /><span className="vs" /></div></div></div></div>) },
  { t: "Consola", v: (
    <div className="viz viz-cli"><pre>{"$ npm i -g mi-cli\n+ mi-cli@1.2.0\n$ mi-cli --help"}<span className="caret" /></pre></div>) },
];

export default function Landing() {
  const { open } = useAuth();
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Tus proyectos, a la vista de todos.</h1>
          <p className="lead">Todo lo que construyes, en un solo enlace.</p>
          <SearchBar size="lg" />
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
          <h2>Tres pasos y listo</h2>
          <ol className="steps">
            {STEPS.map((x, i) => (
              <li key={x.t} style={{ "--n": x.c } as CSSProperties}>
                <span className="num" aria-hidden>{i + 1}</span><h3>{x.t}</h3><p>{x.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec kinds">
        <div className="sec-in kinds-in">
          <div className="kinds-copy">
            <h2>Cada proyecto se muestra como es</h2>
            <p className="lead">Web, móvil, escritorio o consola. Cada uno lleva sus vistas previas, su README, sus tecnologías y los enlaces a su sitio y a su código.</p>
          </div>
          <div className="kgrid">
            {KINDS.map((k) => <article key={k.t} className="kcard">{k.v}<h3>{k.t}</h3></article>)}
          </div>
        </div>
      </section>

      <section className="sec cta">
        <div className="sec-in">
          <h2>Tu portafolio puede estar listo hoy.</h2>
          <div className="cta-row">
            <button className="btn lg" onClick={() => open("signup")}>Crear cuenta</button>
            <button className="ghost lg" onClick={() => open("login")}>Ya tengo cuenta</button>
          </div>
        </div>
      </section>
    </>
  );
}
