import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
const j = (d, s = 200) => Response.json(d, { status: s });
export async function GET(req) {
  const me = await getUser(); if (!me) return deny();
  if (me.rol === "cliente") {
    const r = await q(`SELECT s.id,s.categoria,s.descripcion,s.direccion_texto,s.estado,s.fecha_creacion, (SELECT count(*) FROM cotizaciones c WHERE c.solicitud_id=s.id)::int AS n_cotizaciones
      FROM solicitudes_servicio s WHERE cliente_id=$1 ORDER BY id DESC`, [me.id]);
    return j(r.rows);
  }
  if (me.rol !== "profesional") return deny(403);
  const r = await q(`SELECT s.*, u.nombre AS cliente FROM solicitudes_servicio s JOIN usuarios u ON u.id=s.cliente_id
    WHERE estado='abierta' ORDER BY id DESC LIMIT 50`);
  return j(r.rows);
}
export async function POST(req) {
  const me = await getUser(); if (!me) return deny(); if (me.rol !== "cliente") return deny(403);
  const b = await req.json();
  if (!b.categoria || !b.descripcion || !b.direccion_texto) return j({ error: "datos invalidos" }, 400);
  if (!(Math.abs(Number(b.latitud)) <= 90) || !(Math.abs(Number(b.longitud)) <= 180) || b.latitud === "" || b.longitud === "" || b.latitud == null || b.longitud == null) return j({ error: "Activa tu ubicación GPS para publicar" }, 400);
  if (typeof b.url_evidencia !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(b.url_evidencia) || b.url_evidencia.length > 2.5e6) return j({ error: "Sube una foto del problema" }, 400);
  const r = await q("INSERT INTO solicitudes_servicio(cliente_id,categoria,descripcion,url_evidencia,direccion_texto,latitud,longitud) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id",
    [me.id, b.categoria, b.descripcion, b.url_evidencia, b.direccion_texto, Number(b.latitud), Number(b.longitud)]);
  return j(r.rows[0], 201);
}
