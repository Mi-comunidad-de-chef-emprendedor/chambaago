import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
import { validateImageDataUrl } from "@/lib/image";

export async function POST(req, { params }) {
  const me = await getUser();
  if (!me) return deny();
  if (me.rol !== "cliente") return deny(403);
  const { id } = await params;
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId) || serviceId < 1 || serviceId > 2147483647) return Response.json({ error: "Servicio no encontrado" }, { status: 404 });

  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Solicitud inválida" }, { status: 400 }); }
  const imageCheck = validateImageDataUrl(body?.imagen);
  if (!imageCheck.ok) return Response.json({ error: imageCheck.error }, { status: 400 });

  const r = await q(`UPDATE servicios_activos a SET comprobante_pago_cliente=$2,pago_estado='en_revision'
    FROM solicitudes_servicio s WHERE a.solicitud_id=s.id AND a.id=$1 AND s.cliente_id=$3
      AND a.pago_estado IN ('pendiente','rechazado') AND a.estado_seguimiento='pendiente_pago'
    RETURNING a.id,a.pago_estado`, [serviceId, imageCheck.dataUrl, me.id]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "Este servicio no admite un nuevo comprobante" }, { status: 409 });
}
