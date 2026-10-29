import "./globals.css";
import Logo from "@/components/Logo";
export const metadata = { title: "ChambaaGo — Profesionales verificados, donde los necesitas", description: "ChambaaGo conecta personas con profesionales confiables para resolver servicios a domicilio de forma rápida y segura." };
export default function L({ children }) {
  return (<html lang="es"><body>
    <header className="top"><div className="wrap bar"><a href="/" aria-label="ChambaaGo inicio"><Logo /></a>
      <nav><a href="/#como-funciona">Cómo funciona</a><a href="/#nosotros">Nosotros</a><a href="/profesional">Soy profesional</a><a className="btn-s" href="/cliente">Pedir un servicio</a></nav></div></header>
    <main>{children}</main>
    <footer className="foot"><div className="wrap foot-in"><div><Logo light /><p>Profesionales verificados, a un toque de distancia.<br />Atención y confianza en cada servicio.</p></div>
      <div><b>Plataforma</b><a href="/cliente">Pedir un servicio</a><a href="/profesional">Soy profesional</a></div>
      <div><b>Contacto</b><a href="mailto:chambaago@gmail.com">chambaago@gmail.com</a><a href="https://wa.me/51924706029" target="_blank" rel="noreferrer">WhatsApp 924 706 029</a><span>Perú</span></div>
      <div className="leadership"><b>Dirección</b><span><strong>Director ejecutivo</strong>Victor Navarro</span><span><strong>Gerente general</strong>Yorber Navarro</span></div></div>
      <div className="wrap copy">© {new Date().getFullYear()} ChambaaGo. Todos los derechos reservados.</div></footer>
  </body></html>);
}
