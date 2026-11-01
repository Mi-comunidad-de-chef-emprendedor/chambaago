import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
export async function GET() {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const r = await q(`SELECT a.id,a.comprobante_pago_cliente,a.pago_estado,c.precio_propuesto,
    s.categoria,s.direccion_texto,uc.nombre AS cliente,uc.telefono AS telefono_cliente,
    up.nombre AS profesional,up.telefono AS telefono_profesional
    FROM servicios_activos a JOIN solicitudes_servicio s ON s.id=a.solicitud_id
    JOIN cotizaciones c ON c.id=a.cotizacion_aceptada_id
    JOIN usuarios uc ON uc.id=s.cliente_id JOIN usuarios up ON up.id=c.profesional_id
    WHERE a.pago_estado='en_revision' ORDER BY a.id`);
  return Response.json(r.rows);
}
