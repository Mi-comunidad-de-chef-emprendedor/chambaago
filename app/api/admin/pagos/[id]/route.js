import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";

export async function GET(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const { id } = await params;
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId) || serviceId < 1 || serviceId > 2147483647) return Response.json({ error: "Servicio no encontrado" }, { status: 404 });
  const r = await q("SELECT id,comprobante_pago_cliente FROM servicios_activos WHERE id=$1 AND pago_estado='en_revision'", [serviceId]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "Comprobante no disponible" }, { status: 404 });
}

export async function POST(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const { id } = await params; const { accion } = await req.json();
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId) || serviceId < 1 || serviceId > 2147483647) return Response.json({ error: "Servicio no encontrado" }, { status: 404 });
  if (!["confirmar","rechazar"].includes(accion)) return Response.json({ error: "Acción inválida" }, { status: 400 });
  const next = accion === "confirmar" ? "confirmado" : "rechazado";
  const r = await q(`UPDATE servicios_activos SET pago_estado=$2::varchar,
    pago_confirmado_at=CASE WHEN $2::varchar='confirmado' THEN now() ELSE NULL END,
    estado_seguimiento=CASE WHEN $2::varchar='confirmado' THEN 'pago_confirmado_en_custodia' ELSE estado_seguimiento END
    WHERE id=$1 AND pago_estado='en_revision' RETURNING id,pago_estado,pago_confirmado_at`, [serviceId,next]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "El comprobante ya fue procesado o no está disponible" }, { status: 409 });
}
