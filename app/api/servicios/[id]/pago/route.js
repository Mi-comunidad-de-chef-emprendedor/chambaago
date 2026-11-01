import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
import { validateImageDataUrl } from "@/lib/image";
export async function POST(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (me.rol !== "cliente") return deny(403);
  const { id } = await params;
  const { imagen } = await req.json();
  if (typeof imagen !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(imagen)) return Response.json({ error: "Adjunta un comprobante PNG, JPG o WebP" }, { status: 400 });
  if (imagen.length > 2.5e6) return Response.json({ error: "El comprobante supera el tamaño permitido" }, { status: 413 });
  const r = await q(`UPDATE servicios_activos a SET comprobante_pago_cliente=$2,pago_estado='en_revision'
    FROM solicitudes_servicio s WHERE a.solicitud_id=s.id AND a.id=$1 AND s.cliente_id=$3
    AND a.pago_estado IN ('pendiente','rechazado') AND a.estado_seguimiento='pendiente_pago'
    RETURNING a.id,a.pago_estado`, [id, imagen, me.id]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "Este servicio no admite un nuevo comprobante" }, { status: 409 });
}
