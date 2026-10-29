import "./globals.css";
export const metadata = { title: "ChambaaGo", description: "Servicios y profesionales a tu puerta" };
export default function L({ children }) {
  return (<html lang="es"><body><header><a href="/">ChambaaGo</a><nav><a href="/cliente">Cliente</a><a href="/profesional">Profesional</a><a href="/admin">Admin</a></nav></header><main>{children}</main></body></html>);
}
