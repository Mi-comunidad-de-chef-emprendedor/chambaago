import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
import { validateImageDataUrl } from "@/lib/image";

export async function POST(req, { params }) {
  const me = await getUser();
  if (!me) return deny();
  if (!me.admin) return deny(403);
  const { id } = await params;
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId) || serviceId < 1 || serviceId > 2147483647) return Response.json({ error: "Servicio no encontrado" }, { status: 404 });

  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Solicitud inválida" }, { status: 400 }); }
  const imageCheck = validateImageDataUrl(body?.comprobante);
  if (!imageCheck.ok) return Response.json({ error: imageCheck.error }, { status: 400 });

  const r = await q(`UPDATE servicios_activos SET payout_estado='enviado',payout_comprobante=$2,payout_enviado_at=now()
    WHERE id=$1 AND pago_estado='confirmado' AND estado_seguimiento='completado'
      AND cerrado_at IS NOT NULL AND payout_estado='pendiente'
    RETURNING id,payout_estado,payout_enviado_at`, [serviceId,imageCheck.dataUrl]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "La liquidación aún no cumple los requisitos para enviarse" }, { status: 409 });
}
