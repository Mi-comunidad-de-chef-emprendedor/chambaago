import Logo from "@/components/Logo";

const steps = [
  ["1", "Busca", "Encuentra profesionales por servicio, ubicación y disponibilidad."],
  ["2", "Contacta", "Revisa perfiles verificados y conversa con confianza antes de contratar."],
  ["3", "Resuelve", "Elige la mejor opción y consigue una solución rápida y segura."],
];

export default function Home() {
  return (
    <main>
      <section className="hero"><div className="wrap hero-in"><div>
        <span className="eyebrow">La red de servicios confiables</span>
        <h1>Todo lo que necesitas, <em>en buenas manos.</em></h1>
        <p className="lead">ChambaaGo conecta a personas con profesionales verificados, rápidos y confiables para resolver necesidades del hogar, trabajo y servicios cotidianos.</p>
        <div className="cta"><a className="btn-p" href="/cliente">Encuentra un profesional</a><a className="btn-o" href="#como-funciona">Cómo funciona</a></div>
        <div className="hero-stats"><div><strong>500+</strong><span>Profesionales</span></div><div><strong>4.9/5</strong><span>Calificación</span></div><div><strong>24h</strong><span>Respuesta</span></div></div>
      </div>
      <div className="hero-art"><div className="hero-showcase"><img className="hero-cover" src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1792562336307-LNMRIGsPLIbm7NuRZjIous8Prto7dB.jpg" alt="Interfaz de ChambaaGo para conectar clientes con profesionales" /><div className="brand-card"><Logo size={64} text={false} /><div><strong>ChambaaGo</strong><span>Confianza que llega a tu puerta</span></div></div></div></div></div></section>

      <section id="como-funciona" className="sec"><div className="wrap"><h2 className="h2">Cómo funciona</h2><p className="sub">Una forma sencilla de encontrar la ayuda que necesitas.</p><div className="grid3">{steps.map(([n, title, description]) => <div className="step" key={n}><span className="num">{n}</span><h3>{title}</h3><p>{description}</p></div>)}</div></div></section>

      <section className="sec alt"><div className="wrap trust-section"><div><span className="eyebrow">Hecho para tu tranquilidad</span><h2 className="h2 left">Una mejor forma de resolver lo importante.</h2></div><div className="mv"><article><span className="tagm">Para clientes</span><p>Encuentra ayuda confiable para tu hogar o negocio, compara opciones y elige con tranquilidad.</p></article><article><span className="tagm">Para profesionales</span><p>Conecta con nuevos clientes, muestra tu experiencia y haz crecer tu trabajo.</p></article></div></div></section>

      <section className="band"><div className="wrap"><h2>¿Eres profesional?</h2><p>Forma parte de ChambaaGo y empieza a encontrar nuevas oportunidades cerca de ti.</p><a className="btn-w" href="/profesional">Registrarme como profesional</a></div></section>
    </main>
  );
}
