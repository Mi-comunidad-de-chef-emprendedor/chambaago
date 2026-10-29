import { q } from "@/lib/db"; import { getUser, deny } from "@/lib/auth";
export async function POST(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const { id } = await params; const { accion } = await req.json();
  if (!["confirmar", "rechazar"].includes(accion)) return Response.json({ error: "accion invalida" }, { status: 400 });
  const r = await q(`UPDATE servicios_activos SET comision_estado=$2::varchar, comprobante_comision=CASE WHEN $2::varchar='pendiente' THEN NULL ELSE comprobante_comision END
    WHERE id=$1 AND comision_estado='en_revision' RETURNING id,comision_estado`, [id, accion === "confirmar" ? "confirmada" : "pendiente"]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "No esta en revision" }, { status: 409 });
}
