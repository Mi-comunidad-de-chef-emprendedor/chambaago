import "./globals.css";
import Logo from "@/components/Logo";
export const metadata = { title: "ChambaaGo — Profesionales verificados, donde los necesitas", description: "ChambaaGo conecta personas con profesionales confiables para resolver servicios a domicilio de forma rápida y segura." };
export default function L({ children }) {
  return (<html lang="es"><body>
    <header className="top"><div className="wrap bar"><a href="/" aria-label="ChambaaGo inicio"><Logo /></a>
      <nav><a href="/#como-funciona">Cómo funciona</a><a href="/#nosotros">Nosotros</a><a href="/profesional">Soy profesional</a><a className="btn-s" href="/cliente">Pedir un servicio</a></nav></div></header>
    <main>{children}</main>
    <footer className="foot"><div className="wrap foot-in"><div><Logo light /><p>Profesionales verificados, a un toque de distancia.</p></div>
      <div><b>Plataforma</b><a href="/cliente">Pedir un servicio</a><a href="/profesional">Soy profesional</a></div>
      <div><b>Contacto</b><a href="https://wa.me/51924706029" target="_blank">WhatsApp 924 706 029</a><span>Perú</span></div></div>
      <div className="wrap copy">© {new Date().getFullYear()} ChambaaGo. Todos los derechos reservados.</div></footer>
  </body></html>);
}
