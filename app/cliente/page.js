"use client";
import { useState, useEffect, useCallback } from "react";
import { api, useUser, Auth, gps, foto, ver as verMapa } from "@/lib/client";
const SEG = { pendiente_pago: "Pago pendiente de aprobación", pago_confirmado_en_custodia: "Pago confirmado en custodia", en_camino: "Profesional en camino", en_sitio: "En el sitio", completado: "Completado" };
export default function Cliente() {
  const [u, setU, ready] = useUser("cliente");
  const [sols, setSols] = useState([]); const [servs, setServs] = useState([]); const [cots, setCots] = useState({}); const [pago, setPago] = useState(null);
  const [f, setF] = useState({}); const [loc, setLoc] = useState(null); const [err, setErr] = useState(""); const [cfg, setCfg] = useState({}); const [cfgError, setCfgError] = useState(""); const [serviceErrors, setServiceErrors] = useState({});
  const load = useCallback(async () => { if (!u) return;
    const [nextSols, nextServs] = await Promise.all([api("/api/solicitudes"), api("/api/servicios")]); let nextCfg = {}; try { nextCfg = await api("/api/config"); if (!nextCfg.yape || !nextCfg.titular) setCfgError("Los datos de Yape no están configurados. No realices transferencias hasta que administración los configure."); else setCfgError(""); } catch { setCfgError("No se pudieron cargar los datos de pago. Contacta a soporte antes de transferir."); } setSols(nextSols); setServs(nextServs); setCfg(nextCfg); }, [u]);
  useEffect(() => { load().catch((x) => setErr(x.message)); }, [load]);
  if (!ready) return null; if (!u) return <Auth rol="cliente" onUser={setU} />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ubicar = async () => { setErr(""); try { setLoc(await gps()); } catch (x) { setErr(x.message); } };
  const crear = async (e) => { e.preventDefault(); setErr(""); if (!loc) return setErr("Marca tu ubicación exacta con el GPS"); if (!f.url_evidencia) return setErr("Sube una foto del problema"); try { await api("/api/solicitudes", { body: { ...f, ...loc } }); e.target.reset(); setF({}); setLoc(null); load(); } catch (x) { setErr(x.message); } };
  const ver = async (id) => setCots({ ...cots, [id]: await api("/api/cotizaciones?solicitud_id=" + id) });
  const aceptar = async (id) => { try { setPago(await api(`/api/cotizaciones/${id}/aceptar`, { body: {} })); load(); } catch (x) { setErr(x.message); } };
  return (<div className="customer-workspace"><p>Hola, {u.nombre} · <a href="#" onClick={() => setU(null)}>salir</a></p>
    {pago && <div className="card"><h3>Cotización aceptada</h3><p>Total del servicio: <b>S/ {pago.total}</b><br />Referencia: {pago.pago.referencia}</p>
      {cfgError ? <p className="err">{cfgError}</p> : <p>Yape: <b>{pago.pago.yape}</b> · Titular: {pago.pago.titular}. Adjunta el comprobante en la tarjeta del servicio.</p>}
      <a href={pago.whatsapp} target="_blank" rel="noreferrer">Contactar a administración por WhatsApp</a> · <button type="button" className="sec" onClick={() => setPago(null)}>Cerrar</button></div>}
    <form className="card" onSubmit={crear}><h2>Nueva solicitud</h2>
      <input placeholder="Categoría (ej. Gasfitería)" required onChange={set("categoria")} /><textarea placeholder="Describe el problema" required onChange={set("descripcion")} />
      <input placeholder="Dirección" required onChange={set("direccion_texto")} /><label>Foto del problema (obligatoria)<input type="file" accept="image/*" required onChange={async (e) => { try { setF({ ...f, url_evidencia: await foto(e.target.files[0]) }); } catch (x) { setErr(x.message); } }} /></label>
      <button type="button" className="sec" onClick={ubicar}>{loc ? "Ubicación marcada ✔ (tocar para actualizar)" : "Marcar mi ubicación exacta (GPS)"}</button>
      {err && <p className="err">{err}</p>}<button>Publicar</button></form>
    <h2>Mis solicitudes</h2>
    {sols.map((s) => (<div className="card" key={s.id}><b>{s.categoria}</b> <span className="tag">{s.estado}</span><p>{s.descripcion}</p><small>{s.direccion_texto}</small>
      {s.estado === "abierta" && <button className="sec" onClick={() => ver(s.id)}>Ver cotizaciones ({s.n_cotizaciones})</button>}
      {(cots[s.id] || []).map((c) => (<div className="row" key={c.id}><span>{c.nombre} ({c.especialidad}){c.verificado ? " ✔" : ""} · S/ {c.precio_propuesto} · llega en {c.tiempo_estimado_llegada}</span>
        {s.estado === "abierta" && <button onClick={() => aceptar(c.id)}>Aceptar</button>}</div>))}</div>))}
    <h2>Servicios activos</h2>
    {servs.map((a) => (<div className="card" key={a.id}>
      <b>{a.categoria}</b> · S/ {a.precio_propuesto}<br />
      <span className="tag">{a.estado_seguimiento === "completado" ? (a.resena_id ? "Cerrado" : "Pendiente de reseña") : (SEG[a.estado_seguimiento] || a.estado_seguimiento)}</span> · llega en {a.tiempo_estimado_llegada}
      {(a.pago_estado === "pendiente" || a.pago_estado === "rechazado") ? <div className="payment-box"><h3>Completa el pago del servicio</h3>{a.pago_estado === "rechazado" && <p className="err">El comprobante anterior fue rechazado. Revisa que el abono se haya realizado correctamente y adjunta un nuevo comprobante legible.</p>}<p>Envía el total acordado por Yape y adjunta el comprobante. Administración verificará el pago antes de habilitar el trabajo.</p>{cfgError ? <p className="err">{cfgError}</p> : <><div className="payment-destination"><small>Yape · Titular: {cfg.titular}</small><strong>{cfg.yape}</strong><small>Referencia: CHAMBAAGO-{a.id} · Total: S/ {a.precio_propuesto}</small></div><form onSubmit={async (e) => { e.preventDefault(); const file=e.currentTarget.elements.comprobante.files?.[0]; try { setServiceErrors((prev) => ({...prev,[a.id]:""})); const imagen=await foto(file); await api("/api/servicios/"+a.id+"/pago",{body:{imagen}}); await load(); } catch(x) { setServiceErrors((prev) => ({...prev,[a.id]:x.message})); } }}><label>Comprobante de pago<input name="comprobante" type="file" accept="image/png,image/jpeg,image/webp" required /></label>{serviceErrors[a.id] && <p className="err">{serviceErrors[a.id]}</p>}<button>Enviar comprobante para revisión</button></form></>}</div> : null}
      {a.pago_estado === "legacy" && <p className="payment-wait">Servicio iniciado antes del nuevo flujo de pagos; se conserva su seguimiento anterior.</p>}
      {a.pago_estado === "en_revision" && <p className="payment-wait">Comprobante recibido. Estamos verificando el pago antes de iniciar el servicio.</p>}
      {a.pago_estado === "confirmado" && <p className="payment-ok">✓ Pago verificado por administración. El profesional ya puede iniciar el servicio.</p>}
      {a.profesional_latitud && a.estado_seguimiento !== "completado" && <> · <a href={verMapa(a.profesional_latitud, a.profesional_longitud)} target="_blank" rel="noreferrer">Ver dónde viene el profesional</a></>}
      {a.estado_seguimiento === "completado" && !a.resena_id && <form className="review-form" onSubmit={async (e) => { e.preventDefault(); const d = new FormData(e.currentTarget); try { setErr(""); await api("/api/servicios/" + a.id + "/resena", { body: { calificacion: d.get("calificacion"), comentario: d.get("comentario") } }); await load(); } catch (x) { setServiceErrors((prev) => ({...prev,[a.id]:x.message})); } }}>
        <h3>Tu opinión cierra este servicio</h3><p>Califica la atención y deja un comentario para completar el historial.</p>
        <label>Calificación<select name="calificacion" defaultValue="5" required><option value="5">★★★★★ · Excelente</option><option value="4">★★★★☆ · Muy bueno</option><option value="3">★★★☆☆ · Bueno</option><option value="2">★★☆☆☆ · Regular</option><option value="1">★☆☆☆☆ · Malo</option></select></label>
        <label>Comentario<textarea name="comentario" minLength="8" maxLength="1200" placeholder="Cuéntanos cómo fue el servicio..." required /></label>
        <button>Enviar reseña y cerrar servicio</button>{serviceErrors[a.id] && <p className="err">{serviceErrors[a.id]}</p>}
      </form>}
      {a.resena_id && <div className="review-saved"><strong>Tu valoración: {"★".repeat(a.calificacion)}{"☆".repeat(5-a.calificacion)}</strong><p>{a.resena_comentario}</p><small>Servicio cerrado correctamente</small></div>}
    </div>))}</div>);
}
