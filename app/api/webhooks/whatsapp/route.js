import crypto from "node:crypto";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

function constantTimeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function GET(request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;

  if (!expected) {
    return new Response("WhatsApp webhook is not configured", { status: 503 });
  }
  if (mode !== "subscribe" || !challenge || !constantTimeEqual(token, expected)) {
    return new Response("Forbidden", { status: 403 });
  }
  return new Response(challenge, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function POST(request) {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) {
    return Response.json({ error: "WhatsApp webhook is not configured" }, { status: 503 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 1_000_000) {
    return Response.json({ error: "Payload too large" }, { status: 413 });
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > 1_000_000) {
    return Response.json({ error: "Payload too large" }, { status: 413 });
  }
  const suppliedSignature = request.headers.get("x-hub-signature-256") || "";
  const expectedSignature = "sha256=" + crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  if (!constantTimeEqual(suppliedSignature, expectedSignature)) {
    return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || !Array.isArray(payload.entry)) {
    return Response.json({ error: "Invalid webhook payload" }, { status: 400 });
  }

  const messages = [];
  const statuses = [];
  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      messages.push(...(value.messages || []));
      statuses.push(...(value.statuses || []));
    }
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const message of messages) {
      if (!message.id || !message.from) continue;
      const text = message.text?.body
        ?? message.button?.text
        ?? message.interactive?.button_reply?.title
        ?? message.interactive?.list_reply?.title
        ?? null;
      const mediaId = message.image?.id
        ?? message.document?.id
        ?? message.audio?.id
        ?? message.video?.id
        ?? null;
      const messageTimestamp = Number(message.timestamp);
      const occurredAt = Number.isFinite(messageTimestamp) && messageTimestamp > 0
        ? new Date(messageTimestamp * 1000)
        : null;

      await client.query(
        `INSERT INTO whatsapp_webhook_events
          (event_id, event_type, message_id, sender_phone, message_type, message_text, media_id, occurred_at)
         VALUES ($1, 'message', $2, $3, $4, $5, $6, $7)
         ON CONFLICT (event_id) DO NOTHING`,
        [`message:${message.id}`, message.id, message.from, message.type || "unknown", text, mediaId, occurredAt]
      );
    }

    for (const status of statuses) {
      if (!status.id || !status.status) continue;
      const statusTimestamp = Number(status.timestamp);
      const occurredAt = Number.isFinite(statusTimestamp) && statusTimestamp > 0
        ? new Date(statusTimestamp * 1000)
        : null;
      const eventId = `status:${status.id}:${status.status}:${status.timestamp || "unknown"}`;

      await client.query(
        `INSERT INTO whatsapp_webhook_events
          (event_id, event_type, message_id, sender_phone, delivery_status, occurred_at)
         VALUES ($1, 'status', $2, $3, $4, $5)
         ON CONFLICT (event_id) DO NOTHING`,
        [eventId, status.id, status.recipient_id || null, status.status, occurredAt]
      );
    }

    await client.query("COMMIT");
    return Response.json({ received: messages.length, statuses: statuses.length });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("WhatsApp webhook persistence failed", error);
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  } finally {
    client.release();
  }
}
