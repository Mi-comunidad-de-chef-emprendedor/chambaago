import "./globals.css";
import Logo from "@/components/Logo";
export const metadata = {
  title: "CHAMBAAGO.COM | Servicios confiables para tu hogar",
  description: "Encuentra profesionales verificados, compara cotizaciones y sigue tu servicio con CHAMBAAGO.COM.",
  applicationName: "CHAMBAAGO.COM",
};
export default function Layout({ children }) {
  return (
    <html lang="es">
      <body>
        <header className="top">
          <div className="wrap bar">
            <a href="/" aria-label="CHAMBAAGO.COM inicio"><Logo size={44} /></a>
            <nav aria-label="Navegación principal">
              <a href="/#como-funciona">Cómo funciona</a>
              <a href="/#confianza">Confianza</a>
              <a href="/profesional">Soy profesional</a>
              <a className="btn-s" href="/cliente">Pedir un servicio <span aria-hidden="true">↗</span></a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap foot-in">
            <div><Logo light size={44} /><p>Conectamos hogares con profesionales. Más claridad para el cliente y más oportunidades para quien trabaja.</p></div>
            <div><b>Explora CHAMBAAGO</b><a href="/cliente">Solicitar un servicio</a><a href="/profesional">Unirme como profesional</a><a href="/#como-funciona">Cómo funciona</a></div>
            <div><b>Atención y soporte</b><a href="https://wa.me/51924706029" target="_blank" rel="noreferrer">WhatsApp 924 706 029</a><span>Perú</span></div>
          </div>
          <div className="wrap copy">© {new Date().getFullYear()} CHAMBAAGO.COM · Todos los derechos reservados.</div>
        </footer>
      </body>
    </html>
  );
}
