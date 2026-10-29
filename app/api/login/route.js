import { q } from "@/lib/db"; import { checkPassword, setSession } from "@/lib/auth";
const hits = new Map();
export async function POST(req) {
  const b = await req.json(); const email = String(b.email || "").toLowerCase();
  const n = (hits.get(email) || []).filter((t) => Date.now() - t < 9e5);
  if (n.length >= 8) return Response.json({ error: "Demasiados intentos, espera unos minutos" }, { status: 429 });
  const u = (await q("SELECT id,rol,password_hash FROM usuarios WHERE email=$1", [email])).rows[0];
  if (!u || !checkPassword(String(b.password || ""), u.password_hash)) { hits.set(email, [...n, Date.now()]); return Response.json({ error: "Correo o contraseña incorrectos" }, { status: 401 }); }
  await setSession(u); return Response.json({ id: u.id, rol: u.rol });
}
