"use client";
import { useState, useEffect, useCallback } from "react";
import { api, Auth } from "@/lib/client";
export default function Admin() {
  const [me, setMe] = useState(undefined); const [rows, setRows] = useState([]); const [profs, setProfs] = useState([]);
  const load = useCallback(() => { api("/api/admin/comisiones").then(setRows).catch(() => {}); api("/api/admin/profesionales").then(setProfs).catch(() => {}); }, []);
  useEffect(() => { api("/api/me").then((m) => { setMe(m); if (m?.admin) load(); }).catch(() => setMe(null)); }, [load]);
  const act = async (id, accion) => { await api(`/api/admin/comisiones/${id}`, { body: { accion } }); load(); };
  const pro = async (id, accion) => { await api(`/api/admin/profesionales/${id}`, { body: { accion } }); load(); };
  if (me === undefined) return null;
  if (!me?.admin) return <div><p>Acceso solo para el administrador.</p><Auth rol="cliente" onUser={(u) => { setMe(u); if (u.admin) load(); }} /></div>;
  return (<div><h2>Profesionales por verificar</h2>{!profs.length && <p>Ninguno pendiente.</p>}
    {profs.map((p) => (<div className="card" key={p.id}><b>{p.nombre}</b> · {p.especialidad} · tel. {p.telefono}<br />{p.tipo_documento}: <b>{p.documento_identidad}</b>
      <img src={p.foto_documento} alt="documento" style={{ maxWidth: "100%", marginTop: 8, borderRadius: 8 }} />
      <div className="row"><button className="sec" onClick={() => pro(p.id, "rechazar")}>Rechazar</button><button onClick={() => pro(p.id, "aprobar")}>Aprobar</button></div></div>))}
    <h2>Comisiones por confirmar</h2>{!rows.length && <p>No hay comprobantes pendientes.</p>}
    {rows.map((r) => (<div className="card" key={r.id}><b>{r.profesional}</b> · {r.categoria} · tel. {r.telefono}<br />Debe pagar: <b>S/ {r.comision_plataforma}</b> (10% de S/ {r.precio_propuesto})
      <img src={r.comprobante_comision} alt="comprobante" style={{ maxWidth: "100%", marginTop: 8, borderRadius: 8 }} />
      <div className="row"><button className="sec" onClick={() => act(r.id, "rechazar")}>Rechazar</button><button onClick={() => act(r.id, "confirmar")}>Confirmar pago</button></div></div>))}</div>);
}
