import { q } from "@/lib/db"; import { getUser, deny } from "@/lib/auth";
export async function POST(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (me.rol !== "profesional") return deny(403);
  const { id } = await params; const { imagen } = await req.json();
  if (typeof imagen !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(imagen)) return Response.json({ error: "Sube una imagen (png, jpg o webp)" }, { status: 400 });
  if (imagen.length > 2.5e6) return Response.json({ error: "Imagen muy grande (máx. ~1.8 MB)" }, { status: 413 });
  const r = await q(`UPDATE servicios_activos SET comprobante_comision=$2, comision_estado='en_revision'
    WHERE id=$1 AND estado_seguimiento='completado' AND comision_estado='pendiente'
    AND cotizacion_aceptada_id IN (SELECT id FROM cotizaciones WHERE profesional_id=$3) RETURNING id,comision_estado`, [id, imagen, me.id]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "No disponible para comprobante" }, { status: 409 });
}
