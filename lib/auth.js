import crypto from "crypto";
import { cookies } from "next/headers";
import { q } from "./db";
const secret = () => { const s = process.env.SESSION_SECRET; if (!s && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET requerido"); return s || "dev-secret-inseguro"; };
const sign = (p) => crypto.createHmac("sha256", secret()).update(p).digest("base64url");
export const hashPassword = (pw) => { const salt = crypto.randomBytes(16).toString("hex"); return `${salt}:${crypto.scryptSync(pw, salt, 64).toString("hex")}`; };
export const checkPassword = (pw, h) => { if (!h) return false; const [salt, key] = h.split(":"); const a = Buffer.from(key, "hex"), b = crypto.scryptSync(pw, salt, 64); return a.length === b.length && crypto.timingSafeEqual(a, b); };
export async function setSession(u) {
  const p = Buffer.from(JSON.stringify({ id: u.id, exp: Date.now() + 7 * 864e5 })).toString("base64url");
  (await cookies()).set("sid", `${p}.${sign(p)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 86400 });
}
export async function clearSession() { (await cookies()).delete("sid"); }
export async function getUser() {
  const v = (await cookies()).get("sid")?.value; if (!v) return null;
  const [p, s] = v.split("."); if (!p || !s || sign(p) !== s) return null;
  const d = JSON.parse(Buffer.from(p, "base64url").toString()); if (d.exp < Date.now()) return null;
  const u = (await q(`SELECT u.id,u.nombre,u.email,u.telefono,u.rol,p.especialidad,p.verificado FROM usuarios u LEFT JOIN profesionales p ON p.id=u.id WHERE u.id=$1`, [d.id])).rows[0];
  if (!u) return null;
  u.admin = (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((x) => x.trim()).includes(u.email);
  return u;
}
export const deny = (s = 401) => Response.json({ error: s === 401 ? "Inicia sesión" : "No autorizado" }, { status: s });
