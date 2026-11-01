"use client";
import { useState, useEffect, useCallback } from "react";
import { api, useUser, Auth, mapa, ver as verMapa, gps } from "@/lib/client";
export default function Prof() {
  const [u, setU, ready] = useUser("profesional");
  const [abiertas, setA] = useState([]); const [mis, setM] = useState([]); const [servs, setS] = useState([]); const [f, setF] = useState({}); const [err, setErr] = useState(""); const [cfg, setCfg] = useState({});
  useEffect(() => { api("/api/config").then(setCfg); }, []);
  const load = useCallback(async () => { if (!u) return;
    setA(await api("/api/solicitudes")); setM(await api("/api/cotizaciones?mias=1")); setS(await api("/api/servicios")); }, [u]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const act = Boolean(u) && servs.some((a) => a.estado_seguimiento === "en_camino");
    if (!act) return;
    let cancelled = false;
    const t = setInterval(async () => {
      try {
        const p = await gps();
        if (cancelled) return;
        for (const a of servs) {
          if (cancelled) return;
          if (a.estado_seguimiento === "en_camino") {
            await api("/api/servicios/" + a.id, { method: "PATCH", body: { profesional_latitud: p.latitud, profesional_longitud: p.longitud } });
          }
        }
      } catch {}
    }, 20000);
    return () => { cancelled = true; clearInterval(t); };
  }, [servs, u]);
  if (!ready) return null; if (!u) return <Auth rol="profesional" onUser={setU} />;
  const cotizadas = new Set(mis.map((c) => c.solicitud_id));
  const enviar = async (e, sid) => { e.preventDefault(); setErr(""); const d = new FormData(e.target);
    try { await api("/api/cotizaciones", { body: { solicitud_id: sid, precio_propuesto: d.get("p"), tiempo_estimado_llegada: d.get("t") + " min" } }); load(); } catch (x) { setErr(x.message); } };
  const subir = async (id, file) => { if (!file) return; const rd = new FileReader(); rd.onload = async () => { try { setErr(""); await api(`/api/servicios/${id}/comprobante`, { body: { imagen: rd.result } }); load(); } catch (x) { setErr(x.message); } }; rd.readAsDataURL(file); };
  const estado = async (id, s) => { let p = {}; if (s === "en_camino") { try { const g = await gps(); p = { profesional_latitud: g.latitud, profesional_longitud: g.longitud }; } catch (x) { setErr(x.message); return; } } await api("/api/servicios/" + id, { method: "PATCH", body: { estado_seguimiento: s, ...p } }); load(); };
  return (<div><p>Hola, {u.nombre} ({u.especialidad}){u.verificado ? " ✔ verificado" : " · verificación de documento pendiente: aún no puedes cotizar"} · <a href="#" onClick={() => setU(null)}>salir</a></p>
    <h2>Mis trabajos</h2>{err && <p className="err">{err}</p>}
    {servs.map((a) => (<div className="card" key={a.id}><b>{a.categoria}</b> · {a.direccion_texto}{a.cliente_latitud && <> · <a href={mapa(a.cliente_latitud, a.cliente_longitud)} target="_blank">Cómo llegar (GPS)</a></>}<br />Cobras S/ {(a.precio_propuesto - a.comision_plataforma).toFixed(2)} (comisión S/ {a.comision_plataforma})<br /><span className="tag">{a.estado_seguimiento}</span>{a.resena_id && <div className="review-saved"><strong>Valoración del cliente: {"★".repeat(a.calificacion)}{"☆".repeat(5-a.calificacion)}</strong><p>{a.resena_comentario}</p></div>}
      {a.estado_seguimiento !== "completado" && <div className="row"><button className="sec" onClick={() => estado(a.id, "en_camino")}>En camino</button><button className="sec" onClick={() => estado(a.id, "en_sitio")}>En sitio</button><button onClick={() => estado(a.id, "completado")}>Completado</button></div>}
      {a.estado_seguimiento === "completado" && a.comision_estado === "pendiente" && <div><p className="err">Paga tu comisión de S/ {a.comision_plataforma} por Yape al {cfg.yape} ({cfg.titular}) y sube el comprobante para seguir recibiendo trabajos.</p><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => subir(a.id, e.target.files[0])} /></div>}
      {a.comision_estado === "en_revision" && <p>Comprobante en revisión. Te desbloqueamos cuando se confirme el pago.</p>}{a.comision_estado === "confirmada" && <p className="ok">Comisión confirmada</p>}</div>))}
    <h2>Solicitudes abiertas</h2>
    {abiertas.map((s) => (<div className="card" key={s.id}><b>{s.categoria}</b> <small>· {s.cliente}</small><p>{s.descripcion}</p>{s.url_evidencia && <img src={s.url_evidencia} alt="problema" style={{ maxWidth: "100%", borderRadius: 8 }} />}<br /><small>{s.direccion_texto}</small>{s.latitud && <> · <a href={verMapa(s.latitud, s.longitud)} target="_blank">Ver ubicación</a></>}
      {cotizadas.has(s.id) ? <p className="ok">Ya cotizaste</p> : <form onSubmit={(e) => enviar(e, s.id)}><div className="row"><input name="p" type="number" step="0.01" min="1" placeholder="Precio S/" required /><input name="t" type="number" min="1" max="600" placeholder="Llegas en (minutos)" required /></div><button>Enviar cotización</button></form>}</div>))}</div>);
}