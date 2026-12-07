// Esqueletos genéricos: se muestran mientras el servidor prepara la página (no reflejan el tema del usuario a propósito).
const L = ({ w, h }: { w: string; h?: number }) => <i className="sk line" style={{ width: w, height: h }} />;

export function PortfolioSkeleton({ toolbar = false }: { toolbar?: boolean }) {
  return (
    <div className="pf sk-page" aria-busy="true" aria-label="Cargando portafolio">
      {toolbar && <div className="obar sk-bar"><L w="110px" h={34} /><L w="200px" h={34} /><L w="240px" h={34} /></div>}
      <div className="pf-wrap">
        <aside className="pf-side">
          <div className="side-card sk-card">
            <div className="av-center"><i className="sk circle big" /></div>
            <L w="60%" h={22} /><L w="80%" /><L w="100%" /><L w="90%" /><L w="70%" />
          </div>
        </aside>
        <main className="pf-main">
          {[0, 1].map((s) => (
            <section className="pf-sec" key={s}>
              <L w="180px" h={24} />
              <div className="grid grid">
                {[0, 1, 2].map((c) => <div className="card sk-card" key={c}><i className="sk block" /><div className="body"><L w="55%" h={16} /><L w="90%" /><L w="70%" /></div></div>)}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="pf sk-page" aria-busy="true" aria-label="Cargando proyecto">
      <div className="detail">
        <div className="d-top"><L w="190px" h={40} /></div>
        <div className="d-grid">
          <aside className="d-panel sk-card"><L w="70%" h={30} /><L w="40%" /><L w="95%" /><L w="85%" /><div className="sk-gap" /><L w="100%" /><L w="92%" /><L w="96%" /><L w="60%" /></aside>
          <div className="dstage"><i className="sk block shot" /></div>
        </div>
      </div>
    </div>
  );
}

export function PanelSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <main className="narrow sk-page" aria-busy="true" aria-label="Cargando">
      <L w="220px" h={34} />
      {Array.from({ length: rows }, (_, i) => <div className="panel sk-card" key={i}><L w="35%" h={18} /><L w="80%" /><L w="100%" h={40} /></div>)}
    </main>
  );
}
