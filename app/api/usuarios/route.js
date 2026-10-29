import { pool } from "@/lib/db";
import { hashPassword, setSession } from "@/lib/auth";
const j = (d, s = 200) => Response.json(d, { status: s });
export async function POST(req) {
  const b = await req.json();
  const { nombre, telefono, rol } = b; const pw = String(b.password || ""); const email = b.email?.toLowerCase();
  if (!nombre || !email || !telefono || !["cliente", "profesional"].includes(rol)) return j({ error: "datos invalidos" }, 400);
  if (pw.length < 8) return j({ error: "La contraseña debe tener al menos 8 caracteres" }, 400);
  if ((process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((x) => x.trim()).includes(email)) return j({ error: "correo no disponible" }, 409);
  if (rol === "profesional") {
    const doc = String(b.documento_identidad || "").trim();
    if (!b.especialidad) return j({ error: "especialidad requerida" }, 400);
    if (b.tipo_documento === "DNI" ? !/^\d{8}$/.test(doc) : b.tipo_documento === "CE" ? !/^[A-Za-z0-9]{9,12}$/.test(doc) : true) return j({ error: "Documento invalido: DNI de 8 digitos o carnet de extranjeria de 9 a 12 caracteres" }, 400);
    if (typeof b.foto_documento !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(b.foto_documento) || b.foto_documento.length > 2.5e6) return j({ error: "Sube una foto de tu documento (png, jpg o webp)" }, 400);
    b.documento_identidad = doc.toUpperCase();
  }
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const u = (await c.query("INSERT INTO usuarios(nombre,email,telefono,rol,password_hash) VALUES($1,$2,$3,$4,$5) RETURNING id,nombre,email,telefono,rol", [nombre, email, telefono, rol, hashPassword(pw)])).rows[0];
    if (rol === "profesional")
      await c.query("INSERT INTO profesionales(id,especialidad,documento_identidad,mision_prestador,tipo_documento,foto_documento) VALUES($1,$2,$3,$4,$5,$6)", [u.id, b.especialidad, b.documento_identidad, b.mision_prestador || null, b.tipo_documento, b.foto_documento]);
    await c.query("COMMIT"); await setSession(u); return j(u, 201);
  } catch (e) {
    await c.query("ROLLBACK");
    return j({ error: e.code === "23505" ? "email o documento ya registrado" : "error al registrar" }, e.code === "23505" ? 409 : 500);
  } finally { c.release(); }
}
