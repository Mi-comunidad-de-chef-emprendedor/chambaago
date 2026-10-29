import { cfg } from "@/lib/db";
export async function GET() { const k = cfg(); return Response.json({ yape: k.yape, titular: k.titular }); }
