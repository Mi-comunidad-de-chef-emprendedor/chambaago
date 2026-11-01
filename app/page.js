import Logo from "@/components/Logo";

const pasos = [
  { n: "01", title: "Cuéntanos qué pasó", desc: "Describe el problema, adjunta una foto y comparte tu ubicación para encontrar ayuda cerca.", icon: "M12 3v18M3 12h18" },
  { n: "02", title: "Compara profesionales", desc: "Recibe propuestas con precio y tiempo estimado. Revisa perfiles antes de elegir.", icon: "M4 6h16M4 12h16M4 18h10" },
  { n: "03", title: "Sigue el servicio", desc: "Consulta el estado del trabajo y la ubicación compartida del profesional.", icon: "M3 12h18M12 3l9 9-9 9" },
  { n: "04", title: "Confirma y califica", desc: "Revisa el resultado, confirma la atención y deja tu valoración para cerrar el servicio.", icon: "M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" },
];
const trust = [
  { title: "Profesionales verificados", desc: "Validación de identidad antes de poder enviar cotizaciones.", icon: "M12 3l8 4v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V7z M8.5 12l2.2 2.2 4.8-5" },
  { title: "Precios transparentes", desc: "Compara presupuestos y tiempos antes de aceptar.", icon: "M4 7h16v12H4z M4 10h16 M8 15h4" },
  { title: "Seguimiento GPS", desc: "Ubicación compartida durante el desplazamiento al servicio.", icon: "M12 21s7-5.1 7-11a7 7 0 10-14 0c0 5.9 7 11 7 11z M12 10a2 2 0 100-4 2 2 0 000 4z" },
  { title: "Atención con respaldo", desc: "Historial de solicitud, cotización, atención y valoración.", icon: "M5 4h14v16H5z M8 8h8M8 12h8M8 16h5" },
];
export default function Home() {
  return (
    <div className="landing">
      <section className="hero-premium">
        <div className="hero-glow hero-glow-a" /><div className="hero-glow hero-glow-b" />
        <div className="wrap hero-premium-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot" /> LA FORMA INTELIGENTE DE RESOLVERLO</div>
            <h1>Tu hogar necesita ayuda.<br /><span>La solución está cerca.</span></h1>
            <p className="hero-lead">Conecta con profesionales verificados, compara cotizaciones y sigue tu servicio desde un solo lugar. Fácil para ti. Más oportunidades para quien trabaja.</p>
            <div className="hero-actions"><a className="button-primary" href="/cliente">Solicitar un servicio <span>↗</span></a><a className="button-ghost" href="/profesional">Ofrecer mis servicios</a></div>
            <div className="hero-proof"><div className="proof-avatars"><span>✓</span><span>✓</span><span>✓</span></div><p><strong>Confianza en cada paso</strong><small>Identidad · Cotización · Seguimiento · Reseña</small></p></div>
          </div>
          <div className="hero-visual" aria-label="Vista previa del proceso de servicio">
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
            <div className="service-preview">
              <div className="preview-top"><div><small>CHAMBAAGO / SERVICIOS</small><strong>Tu solicitud</strong></div><span className="secure-pill">● SEGURO</span></div>
              <div className="preview-map"><div className="map-road road-a" /><div className="map-road road-b" /><div className="map-road road-c" /><div className="map-pin pin-home">⌂</div><div className="map-pin pin-pro">✦</div><div className="map-route" /><div className="map-label">Profesional a 8 min</div></div>
              <div className="preview-service"><div className="service-icon">⌁</div><div><strong>Gasfitería · Emergencia</strong><small>Profesional verificado · En camino</small></div><span className="status-live">ACTIVO</span></div>
              <div className="preview-price"><div><small>Cotización aceptada</small><strong>S/ 85.00</strong></div><div className="price-check">✓</div></div>
              <div className="preview-progress"><span /><span /><span /><span /></div>
              <div className="preview-foot"><span>Solicitud</span><span>Confirmación</span><span>Seguimiento</span><span>Reseña</span></div>
            </div>
            <div className="floating-note note-top"><span>✦</span><div><strong>Precio claro</strong><small>Antes de aceptar</small></div></div>
            <div className="floating-note note-bottom"><span>⌖</span><div><strong>GPS activo</strong><small>Servicio en seguimiento</small></div></div>
          </div>
        </div>
        <div className="hero-bottom wrap"><span>UNA PLATAFORMA. DOS COMUNIDADES.</span><div><b>CLIENTES</b><i /> <b>PROFESIONALES</b><i /> <b>ADMINISTRACIÓN SEGURA</b></div></div>
      </section>

      <section className="section-premium wrap" id="como-funciona">
        <div className="section-heading"><span className="section-kicker">SIMPLE. CLARO. CONFIABLE.</span><h2>De un problema a una solución,<br /><em>sin complicaciones.</em></h2><p>Todo el proceso organizado para que sepas qué sigue y quién está a cargo.</p></div>
        <div className="steps-premium">{pasos.map((p) => <article className="step-premium" key={p.n}><div className="step-head"><span>{p.n}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d={p.icon} /></svg></div><h3>{p.title}</h3><p>{p.desc}</p><div className="step-line" /></article>)}</div>
      </section>

      <section className="trust-section" id="confianza"><div className="wrap trust-grid"><div className="trust-intro"><span className="section-kicker">DISEÑADO PARA DAR CONFIANZA</span><h2>Más control para el cliente.<br /><em>Más oportunidades para el profesional.</em></h2><p>CHAMBAAGO conecta las necesidades del hogar con talento local y acompaña cada etapa con información clara.</p><a className="text-link" href="/cliente">Empieza con tu solicitud <span>→</span></a></div><div className="trust-cards">{trust.map((v) => <article className="trust-card" key={v.title}><div className="trust-icon"><svg viewBox="0 0 24 24"><path d={v.icon} /></svg></div><h3>{v.title}</h3><p>{v.desc}</p></article>)}</div></div></section>

      <section className="audience-section wrap"><div className="audience-card audience-client"><span className="audience-label">PARA TU HOGAR</span><div className="audience-symbol">⌂</div><h2>Resuelve lo que importa.</h2><p>Publica tu necesidad, compara opciones y sigue el trabajo hasta dejar tu valoración.</p><a className="button-primary" href="/cliente">Encontrar un profesional <span>↗</span></a></div><div className="audience-card audience-pro"><span className="audience-label">PARA QUIENES SABEN HACER</span><div className="audience-symbol">✦</div><h2>Haz crecer tu trabajo.</h2><p>Registra tu especialidad, valida tu identidad y recibe oportunidades cerca de tu zona.</p><a className="button-light" href="/profesional">Unirme como profesional <span>↗</span></a></div></section>
      <section className="closing-cta"><div className="wrap closing-inner"><div><span className="section-kicker">CHAMBAAGO.COM · PERÚ</span><h2>La ayuda correcta.<br />En el momento que la necesitas.</h2></div><a className="button-primary" href="/cliente">Comenzar ahora <span>↗</span></a></div></section>
    </div>
  );
}
