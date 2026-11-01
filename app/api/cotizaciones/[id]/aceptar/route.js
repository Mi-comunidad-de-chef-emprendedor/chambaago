import { pool, cfg } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";
const j = (d, s = 200) => Response.json(d, { status: s });
export async function POST(req, { params }) {
  const me = await getUser(); if (!me) return deny(); if (me.rol !== "cliente") return deny(403); const { id } = await params; const cliente_id = me.id;
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const cot = (await c.query(`SELECT c.*, s.cliente_id FROM cotizaciones c JOIN solicitudes_servicio s ON s.id=c.solicitud_id
      WHERE c.id=$1 FOR UPDATE OF s`, [id])).rows[0];
    if (!cot || String(cot.cliente_id) !== String(cliente_id)) { await c.query("ROLLBACK"); return j({ error: "no autorizado" }, 403); }
    const st = (await c.query("SELECT estado FROM solicitudes_servicio WHERE id=$1", [cot.solicitud_id])).rows[0];
    if (st.estado !== "abierta") { await c.query("ROLLBACK"); return j({ error: "solicitud ya asignada" }, 409); }
    await c.query("UPDATE cotizaciones SET estado=CASE WHEN id=$1 THEN 'aceptada' ELSE 'rechazada' END WHERE solicitud_id=$2", [id, cot.solicitud_id]);
    await c.query("UPDATE solicitudes_servicio SET estado='en_progreso' WHERE id=$1", [cot.solicitud_id]);
    const sa = (await c.query("INSERT INTO servicios_activos(solicitud_id,cotizacion_aceptada_id,cliente_latitud,cliente_longitud) SELECT id,$2,latitud,longitud FROM solicitudes_servicio WHERE id=$1 RETURNING *", [cot.solicitud_id, id])).rows[0];
    await c.query("COMMIT");
    const k = cfg();
    return j({ servicio: sa, total: cot.precio_propuesto, comision: cot.comision_plataforma,
      pago: { yape: k.yape, titular: k.titular, referencia: `CHAMBAAGO-${sa.id}` },
      whatsapp: `https://wa.me/51${k.wa}?text=${encodeURIComponent(`Hola, pagué por Yape el servicio CHAMBAAGO-${sa.id} (S/ ${cot.precio_propuesto}).`)}` });
  } catch (e) { await c.query("ROLLBACK"); return j({ error: "error" }, 500); } finally { c.release(); }
}
