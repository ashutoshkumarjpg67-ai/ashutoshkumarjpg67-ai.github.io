import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";

type SupportMessage = { id: string; name: string; email: string; subject: string; message: string; at: string };

const globals = globalThis as unknown as { __voltoraSupport?: Map<string, SupportMessage> };
const inbox = globals.__voltoraSupport ?? new Map<string, SupportMessage>();
globals.__voltoraSupport = inbox;

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "support"), 5, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Too many messages. Try again shortly." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim().slice(0, 80);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const subject = String(body.subject ?? "").trim().slice(0, 120);
  const message = String(body.message ?? "").trim().slice(0, 2000);

  if (!name || !subject || message.length < 10) {
    return NextResponse.json({ error: "Please include your name, a subject and at least 10 characters of detail." }, { status: 400 });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Please include a valid email address." }, { status: 400 });
  }

  const id = `TKT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  inbox.set(id, { id, name, email, subject, message, at: new Date().toISOString() });

  return NextResponse.json({
    ok: true,
    id,
    message: "Message received. This demo stores it in memory only — no email is sent and no helpdesk ticket is created.",
  });
}
