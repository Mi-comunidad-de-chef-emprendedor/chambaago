import { q } from "@/lib/db"; import { getUser, deny } from "@/lib/auth";
export async function GET() {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const r = await q(`SELECT a.id, a.comision_estado, a.comprobante_comision, c.comision_plataforma, c.precio_propuesto, u.nombre AS profesional, u.telefono, s.categoria
    FROM servicios_activos a JOIN cotizaciones c ON c.id=a.cotizacion_aceptada_id JOIN usuarios u ON u.id=c.profesional_id JOIN solicitudes_servicio s ON s.id=a.solicitud_id
    WHERE a.comision_estado='en_revision' ORDER BY a.id`);
  return Response.json(r.rows);
}
