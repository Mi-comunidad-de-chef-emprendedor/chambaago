import { pool } from "@/lib/db";
import { getUser, deny } from "@/lib/auth";

const json = (data, status = 200) => Response.json(data, { status });

export async function POST(req, { params }) {
  const me = await getUser();
  if (!me) return deny();
  if (me.rol !== "cliente") return deny(403);

  const { id } = await params;
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId) || serviceId < 1 || serviceId > 2147483647) {
    return json({ error: "Servicio no encontrado" }, 404);
  }

  let body;
  try { body = await req.json(); } catch { return json({ error: "Solicitud inválida" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Solicitud inválida" }, 400);
  }
  const rawRating = body.calificacion;
  const calificacion = typeof rawRating === "number"
    ? rawRating
    : typeof rawRating === "string" && rawRating.trim() !== "" ? Number(rawRating) : NaN;
  const comentario = typeof body.comentario === "string" ? body.comentario.trim() : "";
  if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
    return json({ error: "Selecciona una calificación entre 1 y 5 estrellas" }, 400);
  }
  if (comentario.length < 8 || comentario.length > 1200) {
    return json({ error: "El comentario debe tener entre 8 y 1200 caracteres" }, 400);
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(`SELECT a.id,a.estado_seguimiento,a.cerrado_at,s.cliente_id,c.profesional_id
      FROM servicios_activos a
      JOIN solicitudes_servicio s ON s.id=a.solicitud_id
      JOIN cotizaciones c ON c.id=a.cotizacion_aceptada_id
      WHERE a.id=$1 FOR UPDATE OF a`, [serviceId]);
    const service = result.rows[0];
    if (!service || String(service.cliente_id) !== String(me.id)) {
      await client.query("ROLLBACK");
      return json({ error: "Servicio no encontrado" }, 404);
    }
    if (service.estado_seguimiento !== "completado") {
      await client.query("ROLLBACK");
      return json({ error: "Solo puedes valorar un servicio terminado" }, 409);
    }
    if (service.cerrado_at) {
      await client.query("ROLLBACK");
      return json({ error: "Este servicio ya fue cerrado con su reseña" }, 409);
    }
    await client.query(`INSERT INTO resenas(servicio_id,cliente_id,profesional_id,calificacion,comentario)
      VALUES($1,$2,$3,$4,$5)`, [serviceId, me.id, service.profesional_id, calificacion, comentario]);
    await client.query("UPDATE servicios_activos SET cerrado_at=now() WHERE id=$1", [serviceId]);
    if (calificacion >= 4) {
      await client.query("UPDATE profesionales SET recomendaciones=recomendaciones+1 WHERE id=$1", [service.profesional_id]);
    }
    await client.query("COMMIT");
    return json({ ok: true, servicio_id: serviceId, cerrado: true });
  } catch (error) {
    await client.query("ROLLBACK");
    if (error?.code === "23505") return json({ error: "Ya existe una reseña para este servicio" }, 409);
    return json({ error: "No se pudo guardar la reseña. Inténtalo nuevamente." }, 500);
  } finally {
    client.release();
  }
}
