import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
export async function GET() {
  const me = await getUser(); if (!me) return deny();
  const f = [me.rol === "cliente" ? "s.cliente_id" : "c.profesional_id", me.id];
  const r = await q(`SELECT a.id,a.solicitud_id,a.estado_seguimiento,a.comision_estado,a.fecha_completado,a.cliente_latitud,a.cliente_longitud,a.profesional_latitud,a.profesional_longitud, s.categoria, s.direccion_texto, c.precio_propuesto, c.comision_plataforma, c.tiempo_estimado_llegada
    FROM servicios_activos a JOIN solicitudes_servicio s ON s.id=a.solicitud_id JOIN cotizaciones c ON c.id=a.cotizacion_aceptada_id
    WHERE ${f[0]}=$1 ORDER BY a.id DESC`, [f[1]]);
  return Response.json(r.rows);
}
