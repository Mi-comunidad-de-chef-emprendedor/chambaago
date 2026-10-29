import pg from "pg"; import fs from "fs";
const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
await c.connect();
await c.query(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
console.log("schema ok"); await c.end();
