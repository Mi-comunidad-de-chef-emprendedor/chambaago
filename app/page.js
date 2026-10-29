import Logo from "@/components/Logo";
const pasos = [
  ["1", "Cuéntanos qué necesitas", "Describe el problema, sube una foto y marca tu ubicación exacta con el GPS."],
  ["2", "Recibe cotizaciones", "Profesionales verificados te envían su precio y en cuántos minutos llegan."],
  ["3", "Tú eliges", "Compara y escoge a quien realizará el trabajo. Sin compromisos."],
  ["4", "Sigue su llegada", "Mira cuándo viene en camino y llega directo a tu dirección por GPS."],
];
const valores = [
  ["Confianza", "Cada profesional valida su identidad con DNI o carnet de extranjería antes de cotizar.", "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"],
  ["Transparencia", "Precio y tiempo de llegada claros antes de aceptar. Sin sorpresas.", "M12 5c5 0 9 4 10 7-1 3-5 7-10 7S3 15 2 12c1-3 5-7 10-7zm0 3a4 4 0 100 8 4 4 0 000-8z"],
  ["Rapidez", "Tu ubicación y foto llegan al instante a quienes pueden ayudarte cerca.", "M13 2L4 14h6l-1 8 9-12h-6l1-8z"],
  ["Pago seguro", "Pagas por Yape y el servicio queda registrado y respaldado por la plataforma.", "M3 7h18v10H3zM3 10h18M7 14h4"],
];
export default function Home() {
  return (<>
    <section className="hero"><div className="wrap hero-in"><div>
      <span className="pill">Servicios técnicos a domicilio</span>
      <h1>Profesionales verificados, <em>donde los necesitas</em></h1>
      <p className="lead">Publica tu problema con foto y ubicación, compara cotizaciones y elige a quien realizará el trabajo. Rápido, claro y seguro.</p>
      <div className="cta"><a className="btn-p" href="/cliente">Necesito un servicio</a><a className="btn-o" href="/profesional">Soy profesional</a></div>
      <ul className="ticks"><li>Identidad verificada</li><li>Cotizaciones en minutos</li><li>Llegada por GPS</li></ul></div>
      <div className="hero-art"><div className="hero-showcase"><img className="hero-cover" src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1792562336307-LNMRIGsPLIbm7NuRZjIous8Prto7dB.jpg" alt="Interfaz de ChambaaGo para conectar clientes con profesionales" /><div className="brand-card"><Logo size={72} text={false} /><div><strong>ChambaaGo</strong><span>Confianza que llega a tu puerta</span></div></div></div></div></div></section>

    <section id="como-funciona" className="sec"><div className="wrap"><h2 className="h2">Cómo funciona</h2><p className="sub">Cuatro pasos desde el problema hasta la solución.</p>
      <div className="grid4">{pasos.map(([n, t, d]) => (<div className="step" key={n}><span className="num">{n}</span><h3>{t}</h3><p>{d}</p></div>))}</div></div></section>

    <section id="nosotros" className="sec alt"><div className="wrap"><h2 className="h2">Nuestra razón de ser</h2>
      <div className="mv"><article><span className="tagm">Misión</span><p>Conectar a las personas con profesionales confiables y verificados, para que resolver un problema del hogar o del negocio sea simple, rápido y seguro, y para que los prestadores de servicio generen ingresos con dignidad.</p></article>
        <article><span className="tagm">Visión</span><p>Ser la plataforma de servicios técnicos más confiable de Latinoamérica, donde cada persona encuentra ayuda de calidad en minutos y cada profesional hace crecer su trabajo.</p></article></div></div></section>

    <section className="sec"><div className="wrap"><h2 className="h2">Nuestros valores</h2>
      <div className="grid4">{valores.map(([t, d, p]) => (<div className="val" key={t}><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0b5fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={p} /></svg><h3>{t}</h3><p>{d}</p></div>))}</div></div></section>

    <section className="band"><div className="wrap"><h2>¿Eres profesional? Consigue clientes hoy.</h2><p>Regístrate, verifica tu documento y empieza a cotizar trabajos cerca de ti.</p><a className="btn-w" href="/profesional">Registrarme como profesional</a></div></section>
  </>);
}
