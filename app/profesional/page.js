"use client";
import { useState, useEffect, useCallback } from "react";
import { api, useUser, Auth, mapa, ver as verMapa, gps } from "@/lib/client";
export default function Prof() {
  const [u, setU, ready] = useUser("profesional");
  const [abiertas, setA] = useState([]); const [mis, setM] = useState([]); const [servs, setS] = useState([]); const [f, setF] = useState({}); const [err, setErr] = useState("");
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
}