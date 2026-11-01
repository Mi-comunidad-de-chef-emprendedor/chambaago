"use client";
import { useState, useEffect, useCallback } from "react";
import { api, useUser, Auth, mapa, ver as verMapa, gps } from "@/lib/client";

const ESTADO = {
  pendiente_pago: "Pago pendiente",
  pago_confirmado_en_custodia: "Pago verificado",
  en_camino: "En camino",
  en_sitio: "En el domicilio",
  completado: "Trabajo terminado",
};

export default function Prof() {
  const [u, setU, ready] = useUser("profesional");
  const [abiertas, setA] = useState([]);
  const [mis, setM] = useState([]);
  const [servs, setS] = useState([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    if (!u) return;
    const [open, quotes, active] = await Promise.all([
      api("/api/solicitudes"),
      api("/api/cotizaciones?mias=1"),
      api("/api/servicios"),
    ]);
    setA(open); setM(quotes); setS(active);
  }, [u]);

  useEffect(() => { load().catch((x) => setErr(x.message)); }, [load]);

  useEffect(() => {
    const act = Boolean(u) && servs.some((a) => a.estado_seguimiento === "en_camino" && a.pago_estado === "confirmado");
    if (!act) return;
    let cancelled = false;
    const t = setInterval(async () => {
      try {
        const p = await gps();
        if (cancelled) return;
        for (const a of servs) {
          if (cancelled) return;
          if (a.estado_seguimiento === "en_camino" && a.pago_estado === "confirmado") {
            await api("/api/servicios/" + a.id, { method: "PATCH", body: { profesional_latitud: p.latitud, profesional_longitud: p.longitud } });
          }
        }
      } catch {}
    }, 20000);
    return () => { cancelled = true; clearInterval(t); };
  }, [servs, u]);

  if (!ready) return null;
  if (!u) return <Auth rol="profesional" onUser={setU} />;

  const cotizadas = new Set(mis.map((c) => c.solicitud_id));
  const enviar = async (e, sid) => {
    e.preventDefault(); setErr("");
    const d = new FormData(e.currentTarget);
    try {
      await api("/api/cotizaciones", { body: { solicitud_id: sid, precio_propuesto: d.get("precio"), tiempo_estimado_llegada: d.get("tiempo") + " min" } });
      await load();
    } catch (x) { setErr(x.message); }
  };
  const estado = async (id, next) => {
    setBusy("estado-" + id); setErr("");
    let position = {};
    if (next === "en_camino") {
      try { const p = await gps(); position = { profesional_latitud: p.latitud, profesional_longitud: p.longitud }; }
      catch (x) { setErr(x.message); setBusy(""); return; }
    }
    try { await api("/api/servicios/" + id, { method: "PATCH", body: { estado_seguimiento: next, ...position } }); await load(); }
    catch (x) { setErr(x.message); } finally { setBusy(""); }
  };
  const confirmarRecepcion = async (id) => {
    setBusy("payout-" + id); setErr("");
    try { await api("/api/profesional/pagos/" + id + "/confirmar", { body: {} }); await load(); }
    catch (x) { setErr(x.message); } finally { setBusy(""); }
  };

  return (
    <div className="professional-workspace">
      <div className="dashboard-heading"><div><span className="section-kicker">PANEL DEL PROFESIONAL</span><h2>Hola, {u.nombre}</h2><p>{u.especialidad} · {u.verificado ? "Identidad verificada" : "Verificación pendiente"}</p></div><button className="sec" onClick={load}>↻ Actualizar</button></div>
      {!u.verificado && <div className="notice-warning">Tu documento está pendiente de revisión. Podrás enviar cotizaciones cuando administración apruebe tu identidad.</div>}
      {err && <p className="err">{err}</p>}

      <section className="workspace-section"><div className="workspace-title"><div><span className="section-kicker">TRABAJOS ASIGNADOS</span><h3>Mis servicios</h3></div><span className="tag">{servs.length} servicios</span></div>
        {!servs.length && <p className="empty-state">Todavía no tienes trabajos asignados. Revisa las solicitudes abiertas para enviar una cotización.</p>}
        <div className="workspace-list">{servs.map((a) => <article className="workspace-card" key={a.id}>
          <div className="workspace-card-head"><div><small>ORDEN #{a.id}</small><h4>{a.categoria}</h4><p>{a.direccion_texto}</p></div><span className="tag">{ESTADO[a.estado_seguimiento] || a.estado_seguimiento}</span></div>
          {a.cliente_latitud && <a className="text-link" href={mapa(a.cliente_latitud,a.cliente_longitud)} target="_blank" rel="noreferrer">Abrir ruta al domicilio →</a>}
          <div className="earning-row"><div><small>Recibirás (90%)</small><strong>S/ {Number(a.monto_profesional ?? (Number(a.precio_propuesto)*0.9)).toFixed(2)}</strong></div><div><small>Comisión plataforma (10%)</small><strong>S/ {Number(a.comision_plataforma).toFixed(2)}</strong></div></div>
          {a.pago_estado === "legacy" && <p className="payment-wait">Servicio anterior al nuevo flujo de pagos. Se conserva su seguimiento y no se genera una segunda liquidación.</p>}
          {a.pago_estado === "pendiente" && <p className="payment-wait">Esperando que el cliente envíe el comprobante del pago.</p>}
          {a.pago_estado === "en_revision" && <p className="payment-wait">El cliente envió su comprobante. Administración está verificando el abono antes de habilitar el trabajo.</p>}
          {a.pago_estado === "rechazado" && <p className="payment-wait">El comprobante del cliente fue rechazado. Debe enviar uno válido antes de iniciar el servicio.</p>}
          {a.pago_estado === "confirmado" && a.estado_seguimiento === "pago_confirmado_en_custodia" && <button disabled={busy==="estado-"+a.id} onClick={() => estado(a.id,"en_camino")}>Iniciar ruta</button>}
          {(a.pago_estado === "confirmado" || a.pago_estado === "legacy") && a.estado_seguimiento === "en_camino" && <button disabled={busy==="estado-"+a.id} onClick={() => estado(a.id,"en_sitio")}>Confirmar llegada al domicilio</button>}
          {(a.pago_estado === "confirmado" || a.pago_estado === "legacy") && a.estado_seguimiento === "en_sitio" && <button disabled={busy==="estado-"+a.id} onClick={() => estado(a.id,"completado")}>Terminar trabajo</button>}
          {a.payout_estado === "legacy" && a.estado_seguimiento === "completado" && <p className="payment-wait">Servicio histórico finalizado bajo el flujo anterior; no se abrirá una nueva liquidación.</p>}
          {a.estado_seguimiento === "completado" && !a.cerrado_at && <p className="payment-wait">Trabajo terminado. El cliente debe enviar su reseña obligatoria para cerrar el servicio.</p>}
          {a.estado_seguimiento === "completado" && a.cerrado_at && a.payout_estado === "pendiente" && <p className="payment-wait">Servicio cerrado. Administración tiene pendiente transferirte el 90%.</p>}
          {a.payout_estado === "enviado" && <div className="payout-box"><strong>Transferencia enviada: S/ {Number(a.monto_profesional ?? (Number(a.precio_propuesto)*0.9)).toFixed(2)}</strong><p>Confirma únicamente cuando veas el dinero abonado en tu cuenta.</p>{a.payout_comprobante && <a href={a.payout_comprobante} target="_blank" rel="noreferrer"><img className="admin-proof" src={a.payout_comprobante} alt="Comprobante de transferencia" /></a>}<button disabled={busy==="payout-"+a.id} onClick={() => confirmarRecepcion(a.id)}>Confirmar recepción del dinero</button></div>}
          {a.payout_estado === "confirmado" && <p className="payment-ok">✓ Has confirmado la recepción de tu pago.</p>}
          {a.resena_id && <div className="review-saved"><strong>Valoración del cliente: {"★".repeat(a.calificacion)}{"☆".repeat(5-a.calificacion)}</strong><p>{a.resena_comentario}</p></div>}
        </article>)}</div>
      </section>

      <section className="workspace-section"><div className="workspace-title"><div><span className="section-kicker">OPORTUNIDADES CERCANAS</span><h3>Solicitudes abiertas</h3></div><span className="tag">{abiertas.length} disponibles</span></div>
        {!abiertas.length && <p className="empty-state">No hay solicitudes abiertas en este momento.</p>}
        <div className="workspace-list">{abiertas.map((s) => <article className="workspace-card" key={s.id}>
          <div className="workspace-card-head"><div><small>CLIENTE · {s.cliente}</small><h4>{s.categoria}</h4></div><span className="tag">{s.estado}</span></div>
          <p>{s.descripcion}</p>
          {s.url_evidencia && <a href={s.url_evidencia} target="_blank" rel="noreferrer"><img className="request-photo" src={s.url_evidencia} alt="Foto del problema reportado" /></a>}
          <small>{s.direccion_texto}</small>{s.latitud && <p><a className="text-link" href={verMapa(s.latitud,s.longitud)} target="_blank" rel="noreferrer">Ver ubicación del cliente →</a></p>}
          {cotizadas.has(s.id) ? <p className="payment-ok">Ya enviaste una cotización para esta solicitud.</p> : <form className="quote-form" onSubmit={(e) => enviar(e,s.id)}><div className="quote-fields"><label>Tu precio (S/)<input name="precio" type="number" step="0.01" min="1" placeholder="Ej. 120" required /></label><label>Llegas en (minutos)<input name="tiempo" type="number" min="1" max="600" placeholder="Ej. 25" required /></label></div><button disabled={!u.verificado}>Enviar cotización</button></form>}
        </article>)}</div>
      </section>
    </div>
  );
}
