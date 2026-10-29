import { q } from "@/lib/db"; import { getUser, deny } from "@/lib/auth";
export async function POST(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const { id } = await params; const { accion } = await req.json();
  if (accion === "aprobar") { const r = await q("UPDATE profesionales SET verificado=true WHERE id=$1 RETURNING id", [id]); return Response.json({ ok: r.rowCount === 1 }); }
  if (accion === "rechazar") { const r = await q("DELETE FROM usuarios WHERE id=$1 AND rol='profesional' AND id IN (SELECT id FROM profesionales WHERE verificado=false) RETURNING id", [id]); return Response.json({ ok: r.rowCount === 1 }); }
  return Response.json({ error: "accion invalida" }, { status: 400 });
}
