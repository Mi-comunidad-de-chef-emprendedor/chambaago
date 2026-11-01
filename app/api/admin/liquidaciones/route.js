import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
export async function GET() {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const r = await q(`SELECT a.id,a.estado_seguimiento,a.cerrado_at,c.precio_propuesto,
    ROUND(c.precio_propuesto*0.10,2) AS comision_plataforma,
    ROUND(c.precio_propuesto*0.90,2) AS monto_profesional,
    s.categoria,uc.nombre AS cliente,up.nombre AS profesional,up.telefono AS telefono_profesional
    FROM servicios_activos a JOIN solicitudes_servicio s ON s.id=a.solicitud_id
    JOIN cotizaciones c ON c.id=a.cotizacion_aceptada_id
    JOIN usuarios uc ON uc.id=s.cliente_id JOIN usuarios up ON up.id=c.profesional_id
    WHERE a.pago_estado='confirmado' AND a.estado_seguimiento='completado'
      AND a.cerrado_at IS NOT NULL AND a.payout_estado='pendiente'
    ORDER BY a.id`);
  return Response.json(r.rows);
}
