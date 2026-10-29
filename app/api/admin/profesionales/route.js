import { q } from "@/lib/db"; import { getUser, deny } from "@/lib/auth";
export async function GET() {
  const me = await getUser(); if (!me) return deny(); if (!me.admin) return deny(403);
  const r = await q(`SELECT p.id, u.nombre, u.telefono, u.email, p.especialidad, p.tipo_documento, p.documento_identidad, p.foto_documento
    FROM profesionales p JOIN usuarios u ON u.id=p.id WHERE p.verificado=false ORDER BY p.id`);
  return Response.json(r.rows);
}
