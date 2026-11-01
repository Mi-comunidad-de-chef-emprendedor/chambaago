"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { api, Auth, foto } from "@/lib/client";

export default function Admin() {
  const [me, setMe] = useState(undefined);
  const [profs, setProfs] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [pagosOffset, setPagosOffset] = useState(0);
  const pagosLoadedOffset = useRef(0);
  const [pagosPageOffset, setPagosPageOffset] = useState(0);
  const [pagosHasNext, setPagosHasNext] = useState(false);
  const [paymentProofs, setPaymentProofs] = useState({});
  const [liquidaciones, setLiquidaciones] = useState([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setErr("");
    const results = await Promise.allSettled([
      api("/api/admin/profesionales"),
      api(`/api/admin/pagos?limit=31&offset=${pagosOffset}`),
      api("/api/admin/liquidaciones"),
    ]);
    setProfs((prev) => results[0].status === "fulfilled" ? results[0].value : prev);
    if (results[1].status === "fulfilled") {
      const paymentRows = results[1].value;
      setPagos(paymentRows.slice(0, 30));
      pagosLoadedOffset.current = pagosOffset;
      setPagosPageOffset(pagosOffset);
      setPagosHasNext(paymentRows.length > 30);
    }
    setLiquidaciones((prev) => results[2].status === "fulfilled" ? results[2].value : prev);
    if (results[1].status === "rejected") setPagosOffset(pagosLoadedOffset.current);
    const failed = results.find((r) => r.status === "rejected");
    if (failed) setErr(failed.reason?.message || "No se pudieron actualizar todos los paneles");
  }, [pagosOffset]);

  useEffect(() => {
    api("/api/me").then((m) => { setMe(m); if (m?.admin) load(); }).catch(() => setMe(null));
  }, [load]);

  const profesional = async (id, accion) => {
    setBusy("pro-" + id); setErr("");
    try { await api("/api/admin/profesionales/" + id, { body: { accion } }); await load(); }
    catch (x) { setErr(x.message); } finally { setBusy(""); }
  };
  const pago = async (id, accion) => {
    setBusy("pago-" + id); setErr("");
    try { await api("/api/admin/pagos/" + id, { body: { accion } }); await load(); }
    catch (x) { setErr(x.message); } finally { setBusy(""); }
  };
  const verComprobante = async (id) => {
    setBusy("proof-" + id); setErr("");
    try { const data = await api("/api/admin/pagos/" + id); setPaymentProofs((prev) => ({ ...prev, [id]: data.comprobante_pago_cliente })); }
    catch (x) { setErr(x.message); } finally { setBusy(""); }
  };
  const enviarLiquidacion = async (id, file) => {
    if (!file) return;
    setBusy("payout-" + id); setErr("");
    try {
      const comprobante = await foto(file);
      await api("/api/admin/liquidaciones/" + id, { body: { comprobante } });
      await load();
    } catch (x) { setErr(x.message); } finally { setBusy(""); }
  };

  if (me === undefined) return null;
  if (!me?.admin) return <div><p>Acceso solo para el administrador.</p><Auth rol="cliente" onUser={(u) => { setMe(u); if (u.admin) load(); }} /></div>;

  return (
    <div className="admin-workspace">
      <div className="dashboard-heading"><div><span className="section-kicker">CENTRO DE CONTROL</span><h2>Administración CHAMBAAGO</h2><p>Verifica profesionales, valida pagos y controla las liquidaciones.</p></div><button className="sec" onClick={load}>↻ Actualizar panel</button></div>
      {err && <p className="err">{err}</p>}
      <div className="admin-metrics">
        <div><strong>{profs.length}</strong><span>Profesionales por verificar</span></div>
        <div><strong>{pagos.length}</strong><span>Pagos por revisar</span></div>
        <div><strong>{liquidaciones.length}</strong><span>Liquidaciones pendientes</span></div>
      </div>

      <section className="admin-section"><div className="admin-section-title"><div><span className="section-kicker">CONTROL DE CALIDAD</span><h3>Verificación de profesionales</h3></div><span className="tag">{profs.length} pendientes</span></div>
        {!profs.length && <p className="empty-state">No hay profesionales pendientes de verificación.</p>}
        <div className="admin-list">{profs.map((p) => <article className="admin-item" key={p.id}><div className="admin-item-main"><div><h4>{p.nombre}</h4><p>{p.especialidad} · {p.telefono}</p><small>{p.tipo_documento}: {p.documento_identidad}</small></div><span className="status-chip">IDENTIDAD PENDIENTE</span></div>
          {p.foto_documento && <a href={p.foto_documento} target="_blank" rel="noreferrer"><img className="admin-proof" src={p.foto_documento} alt="Documento del profesional" /></a>}
          <div className="admin-actions"><button className="sec" disabled={busy==="pro-"+p.id} onClick={() => profesional(p.id,"rechazar")}>Rechazar</button><button disabled={busy==="pro-"+p.id} onClick={() => profesional(p.id,"aprobar")}>Aprobar profesional</button></div>
        </article>)}</div>
      </section>

      <section className="admin-section"><div className="admin-section-title"><div><span className="section-kicker">COBROS</span><h3>Comprobantes de clientes</h3><p>El cliente paga el 100%. Aprueba solo después de verificar el abono recibido.</p></div><span className="tag">{pagos.length} por revisar</span></div>
        {!pagos.length && <p className="empty-state">No hay comprobantes pendientes de revisión.</p>}
        <div className="admin-list">{pagos.map((p) => <article className="admin-item" key={p.id}><div className="admin-item-main"><div><h4>Servicio #{p.id} · {p.categoria}</h4><p>Cliente: {p.cliente} ({p.telefono_cliente})</p><small>Profesional: {p.profesional} · Total: S/ {p.precio_propuesto}</small></div><span className="status-chip">PAGO EN REVISIÓN</span></div>
          {paymentProofs[p.id] ? <a href={paymentProofs[p.id]} target="_blank" rel="noreferrer"><img className="admin-proof" src={paymentProofs[p.id]} alt="Comprobante de pago del cliente" /></a> : <button className="sec" disabled={busy==="proof-"+p.id} onClick={() => verComprobante(p.id)}>Ver comprobante</button>}
          <div className="admin-actions"><button className="sec" disabled={busy==="pago-"+p.id} onClick={() => pago(p.id,"rechazar")}>Rechazar comprobante</button><button disabled={busy==="pago-"+p.id} onClick={() => pago(p.id,"confirmar")}>Confirmar pago recibido</button></div>
        </article>)}</div>
        <div className="admin-actions">
          <button className="sec" disabled={pagosOffset === 0 || Boolean(busy)} onClick={() => setPagosOffset((value) => Math.max(0, value - 30))}>Anterior</button>
          <span className="admin-hint">Mostrando {pagos.length ? pagosPageOffset + 1 : 0}–{pagosPageOffset + pagos.length}</span>
          <button disabled={!pagosHasNext || Boolean(busy)} onClick={() => setPagosOffset((value) => value + 30)}>Siguiente</button>
        </div>
      </section>

      <section className="admin-section"><div className="admin-section-title"><div><span className="section-kicker">LIQUIDACIONES</span><h3>Transferencias a profesionales</h3><p>Tras completar el servicio y recibir la reseña del cliente, transfiere manualmente el 90% y registra el comprobante.</p></div><span className="tag">{liquidaciones.length} pendientes</span></div>
        {!liquidaciones.length && <p className="empty-state">No hay liquidaciones listas para enviar.</p>}
        <div className="admin-list">{liquidaciones.map((p) => <article className="admin-item" key={p.id}><div className="admin-item-main"><div><h4>Servicio #{p.id} · {p.categoria}</h4><p>Profesional: {p.profesional} ({p.telefono_profesional})</p><small>Cliente: {p.cliente} · Cobro total: S/ {p.precio_propuesto}</small></div><strong className="payout-amount">S/ {p.monto_profesional}</strong></div>
          <div className="payout-breakdown"><span>Profesional 90% <b>S/ {p.monto_profesional}</b></span><span>Plataforma 10% <b>S/ {p.comision_plataforma}</b></span></div>
          <label>Adjunta el comprobante de la transferencia realizada<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy==="payout-"+p.id} onChange={(e) => enviarLiquidacion(p.id,e.target.files?.[0])} /></label>
          <small className="admin-hint">Primero realiza la transferencia por tu canal bancario. Al subir el comprobante, el profesional podrá confirmar la recepción.</small>
        </article>)}</div>
      </section>
    </div>
  );
}
