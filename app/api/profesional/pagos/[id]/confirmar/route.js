import { q } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
export async function POST(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (me.rol !== "profesional") return deny(403);
  const { id } = await params;
  const r = await q(`UPDATE servicios_activos a SET payout_estado='confirmado',payout_confirmado_at=now()
    WHERE a.id=$1 AND a.payout_estado='enviado'
      AND a.cotizacion_aceptada_id IN (SELECT id FROM cotizaciones WHERE profesional_id=$2)
    RETURNING a.id,a.payout_estado,a.payout_confirmado_at`, [id,me.id]);
  return r.rowCount ? Response.json(r.rows[0]) : Response.json({ error: "No hay una transferencia pendiente de confirmar para este servicio" }, { status: 409 });
}
