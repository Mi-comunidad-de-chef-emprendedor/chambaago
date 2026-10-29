import pg from "pg";
const g = globalThis;
export const pool = g._pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
export const q = (t, p) => pool.query(t, p);
export const cfg = () => ({
  wa: process.env.WHATSAPP_NUMERO_EMPRESA, yape: process.env.YAPE_NUMERO_RECAUDACION,
  titular: process.env.YAPE_TITULAR_CUENTA });
