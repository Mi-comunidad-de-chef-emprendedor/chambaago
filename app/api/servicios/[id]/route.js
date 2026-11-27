import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
const ESTADOS = ["pago_confirmado_en_custodia", "en_camino", "en_sitio", "completado"];
export async function PATCH(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (me.rol !== "profesional") return deny(403);
  const { id } = await params; const b = await req.json();
  if (b.estado_seguimiento && !ESTADOS.includes(b.estado_seguimiento)) return Response.json({ error: "estado invalido" }, { status: 400 });
  const done = b.estado_seguimiento === "completado";
  const r = await q(`UPDATE servicios_activos SET estado_seguimiento=COALESCE($2::varchar,estado_seguimiento),
    cliente_latitud=COALESCE($3,cliente_latitud), cliente_longitud=COALESCE($4,cliente_longitud),
    profesional_latitud=COALESCE($5,profesional_latitud), profesional_longitud=COALESCE($6,profesional_longitud),
    fecha_completado=CASE WHEN $7::boolean THEN now() ELSE fecha_completado END WHERE id=$1 AND (pago_estado='confirmado' OR (pago_estado='legacy' AND estado_seguimiento IN ('en_camino','en_sitio'))) AND cotizacion_aceptada_id IN (SELECT id FROM cotizaciones WHERE profesional_id=$8)
    AND ($2::varchar IS NULL OR ($2::varchar='en_camino' AND estado_seguimiento='pago_confirmado_en_custodia') OR ($2::varchar='en_sitio' AND estado_seguimiento='en_camino') OR ($2::varchar='completado' AND estado_seguimiento='en_sitio')) RETURNING *`,
    [id, b.estado_seguimiento ?? null, b.cliente_latitud ?? null, b.cliente_longitud ?? null, b.profesional_latitud ?? null, b.profesional_longitud ?? null, done, me.id]);
  if (!r.rowCount) return Response.json({ error: "Transición no permitida, servicio no encontrado o pago aún no aprobado" }, { status: 404 });
  if (done) await q("UPDATE solicitudes_servicio SET estado='completada' WHERE id=$1", [r.rows[0].solicitud_id]);
  return Response.json(r.rows[0]);
}
