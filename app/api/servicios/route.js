import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
export async function GET() {
  const me = await getUser(); if (!me) return deny();
  const f = [me.rol === "cliente" ? "s.cliente_id" : "c.profesional_id", me.id];
  const r = await q(`SELECT a.id,a.solicitud_id,a.estado_seguimiento,a.comision_estado,a.fecha_completado,a.cerrado_at,
      a.cliente_latitud,a.cliente_longitud,a.profesional_latitud,a.profesional_longitud,
      a.pago_estado,a.pago_confirmado_at,a.payout_estado,
      CASE WHEN $2='profesional' AND a.payout_estado='enviado' THEN a.payout_comprobante ELSE NULL END AS payout_comprobante,a.payout_enviado_at,a.payout_confirmado_at,
      s.categoria,s.direccion_texto,c.precio_propuesto,c.comision_plataforma,c.tiempo_estimado_llegada,
      c.profesional_id,ROUND(c.precio_propuesto*0.90,2) AS monto_profesional,r.id AS resena_id,r.calificacion,r.comentario AS resena_comentario,r.fecha_creacion AS resena_fecha
    FROM servicios_activos a
    JOIN solicitudes_servicio s ON s.id=a.solicitud_id
    JOIN cotizaciones c ON c.id=a.cotizacion_aceptada_id
    LEFT JOIN resenas r ON r.servicio_id=a.id
    WHERE ${f[0]}=$1 ORDER BY a.id DESC`, [f[1], me.rol]);
  return Response.json(r.rows);
}
