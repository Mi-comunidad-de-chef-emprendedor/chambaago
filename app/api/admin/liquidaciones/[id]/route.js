import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
import { validateImageDataUrl } from "@/lib/image";
export async function POST(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const { id } = await params; const { comprobante } = await req.json();
  if (typeof comprobante !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(comprobante)) return Response.json({ error: "Adjunta el comprobante de la transferencia al profesional" }, { status: 400 });
  if (comprobante.length > 2.5e6) return Response.json({ error: "El comprobante supera el tamaño permitido" }, { status: 413 });
  const r = await q(`UPDATE servicios_activos SET payout_estado='enviado',payout_comprobante=$2,payout_enviado_at=now()
    WHERE id=$1 AND pago_estado='confirmado' AND estado_seguimiento='completado'
      AND cerrado_at IS NOT NULL AND payout_estado='pendiente' RETURNING id,payout_estado,payout_enviado_at`, [id,comprobante]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "La liquidación aún no cumple los requisitos para enviarse" }, { status: 409 });
}
