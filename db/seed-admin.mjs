import pg from "pg"; import crypto from "crypto";
const email = (process.env.ADMIN_EMAILS || "").split(",")[0]?.trim().toLowerCase(); const pw = process.env.ADMIN_PASSWORD;
if (!email || !pw) { console.log("seed-admin: sin ADMIN_EMAILS/ADMIN_PASSWORD, omitido"); process.exit(0); }
if (pw.length < 8) { console.error("ADMIN_PASSWORD muy corta"); process.exit(1); }
const salt = crypto.randomBytes(16).toString("hex"); const h = `${salt}:${crypto.scryptSync(pw, salt, 64).toString("hex")}`;
const c = new pg.Client({ connectionString: process.env.DATABASE_URL }); await c.connect();
await c.query(`INSERT INTO usuarios(nombre,email,telefono,rol,password_hash) VALUES('Administrador',$1,'-','cliente',$2)
  ON CONFLICT (email) DO UPDATE SET password_hash=EXCLUDED.password_hash`, [email, h]);
console.log("admin listo:", email); await c.end();
