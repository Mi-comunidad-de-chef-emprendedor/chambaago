"use client";
import { useState, useEffect } from "react";
export const api = async (url, opts) => {
  const r = await fetch(url, opts && { method: opts.method || "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(opts.body) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "Error"); return d;
};
export function useUser(rol) {
  const [u, setU] = useState(null); const [ready, setReady] = useState(false);
  useEffect(() => { api("/api/me").then((m) => { if (m && m.rol === rol) setU(m); }).catch(() => {}).finally(() => setReady(true)); }, [rol]);
  const save = async (x) => { if (!x) await api("/api/logout", { body: {} }); setU(x); };
  return [u, save, ready];
}
export function Auth({ rol, onUser }) {
  const [mode, setMode] = useState("login"); const [f, setF] = useState({}); const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async (e) => { e.preventDefault(); setErr("");
    try { if (mode === "login") await api("/api/login", { body: { email: f.email, password: f.password } }); else await api("/api/usuarios", { body: { ...f, rol } });
      const u = await api("/api/me"); if (!u || u.rol !== rol) { await api("/api/logout", { body: {} }); throw new Error("Esta cuenta es de otro rol"); } onUser(u); } catch (x) { setErr(x.message); } };
  return (<form className="card" onSubmit={go}><h2>{mode === "login" ? "Ingresar" : "Crear cuenta"}</h2>
    {mode === "reg" && <><input placeholder="Nombre completo" required onChange={set("nombre")} /><input placeholder="Teléfono" required onChange={set("telefono")} />
      {rol === "profesional" && <><input placeholder="Especialidad (ej. gasfitero)" required onChange={set("especialidad")} /><select required defaultValue="" onChange={set("tipo_documento")}><option value="" disabled>Tipo de documento</option><option value="DNI">DNI</option><option value="CE">Carnet de extranjería</option></select><input placeholder="Número de documento" required onChange={set("documento_identidad")} /><label>Foto de tu documento (se revisa para verificarte)<input type="file" accept="image/*" required onChange={async (e) => { try { setF({ ...f, foto_documento: await foto(e.target.files[0]) }); } catch (x) { setErr(x.message); } }} /></label><textarea placeholder="Tu misión como prestador" onChange={set("mision_prestador")} /></>}</>}
    <input type="email" placeholder="Correo" required onChange={set("email")} /><input type="password" placeholder="Contraseña (mín. 8 caracteres)" required minLength={mode === "reg" ? 8 : 1} onChange={set("password")} />
    {err && <p className="err">{err}</p>}<button>{mode === "login" ? "Entrar" : "Registrarme"}</button>
    <button type="button" className="sec" onClick={() => setMode(mode === "login" ? "reg" : "login")}>{mode === "login" ? "Crear cuenta nueva" : "Ya tengo cuenta"}</button></form>);
}

export const mapa = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
export const ver = (lat, lng) => `https://www.google.com/maps?q=${lat},${lng}`;
export const gps = () => new Promise((ok, no) => !navigator.geolocation ? no(new Error("Tu navegador no tiene GPS")) :
  navigator.geolocation.getCurrentPosition((p) => ok({ latitud: p.coords.latitude, longitud: p.coords.longitude }), () => no(new Error("Permite el acceso a tu ubicación")), { enableHighAccuracy: true, timeout: 15000 }));
export const foto = (file) => new Promise((ok, no) => { const img = new Image(); const url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 1200 / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8)); };
  img.onerror = () => no(new Error("Imagen invalida")); img.src = url; });
