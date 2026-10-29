import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
const j = (d, s = 200) => Response.json(d, { status: s });
export async function GET(req) {
  const me = await getUser(); if (!me) return deny();
  const sp = new URL(req.url).searchParams;
  if (sp.get("solicitud_id")) {
    if (me.rol !== "cliente") return deny(403);
    const r = await q(`SELECT c.*, u.nombre, p.especialidad, p.verificado, p.recomendaciones FROM cotizaciones c
      JOIN profesionales p ON p.id=c.profesional_id JOIN usuarios u ON u.id=p.id
      JOIN solicitudes_servicio s ON s.id=c.solicitud_id
      WHERE c.solicitud_id=$1 AND s.cliente_id=$2 ORDER BY c.precio_propuesto`, [sp.get("solicitud_id"), me.id]);
    return j(r.rows);
  }
  if (me.rol === "profesional" && sp.get("mias")) {
    const r = await q(`SELECT c.*, s.categoria, s.descripcion, s.direccion_texto, s.estado AS estado_solicitud
      FROM cotizaciones c JOIN solicitudes_servicio s ON s.id=c.solicitud_id
      WHERE c.profesional_id=$1 ORDER BY c.id DESC`, [me.id]);
    return j(r.rows);
  }
  return j({ error: "filtro requerido" }, 400);
}
export async function POST(req) {
  const me = await getUser(); if (!me) return deny(); if (me.rol !== "profesional") return deny(403);
  const b = await req.json(); b.profesional_id = me.id;
  if (!me.verificado) return j({ error: "Tu cuenta aún no está verificada. Revisaremos tu documento pronto." }, 403);
  const deuda = await q("SELECT 1 FROM servicios_activos a JOIN cotizaciones c ON c.id=a.cotizacion_aceptada_id WHERE c.profesional_id=$1 AND a.estado_seguimiento='completado' AND a.comision_estado<>'confirmada' LIMIT 1", [me.id]);
  if (deuda.rowCount) return j({ error: "Tienes una comisión del 10% sin confirmar. Sube tu comprobante de Yape y espera la confirmación para recibir más trabajos." }, 402);
  const precio = Number(b.precio_propuesto);
  if (!b.solicitud_id || !b.profesional_id || !(precio > 0) || !b.tiempo_estimado_llegada) return j({ error: "datos invalidos" }, 400);
  const p = await q("SELECT 1 FROM profesionales WHERE id=$1", [b.profesional_id]);
  if (!p.rowCount) return j({ error: "profesional invalido" }, 403);
  const s = await q("SELECT 1 FROM solicitudes_servicio WHERE id=$1 AND estado='abierta'", [b.solicitud_id]);
  if (!s.rowCount) return j({ error: "solicitud no disponible" }, 409);
  const d = await q("SELECT 1 FROM cotizaciones WHERE solicitud_id=$1 AND profesional_id=$2", [b.solicitud_id, b.profesional_id]);
  if (d.rowCount) return j({ error: "ya cotizaste esta solicitud" }, 409);
  const r = await q("INSERT INTO cotizaciones(solicitud_id,profesional_id,precio_propuesto,tiempo_estimado_llegada) VALUES($1,$2,$3,$4) RETURNING *",
    [b.solicitud_id, b.profesional_id, precio, b.tiempo_estimado_llegada]);
  return j(r.rows[0], 201);
}
