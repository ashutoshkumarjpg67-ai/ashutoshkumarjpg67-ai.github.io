import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const subscribers = new Set<string>();
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "newsletter"), 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = String((body as { email?: unknown })?.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const already = subscribers.has(email);
  subscribers.add(email);

  return NextResponse.json({
    ok: true,
    message: already
      ? "You are already on the list. (Demo build — no emails are sent.)"
      : "You're on the list. (Demo build — no emails are sent.)",
  });
}
