import { NextResponse } from "next/server";
import { answerShoppingQuery } from "@/lib/assistant";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "assistant"), 20, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many questions in a minute. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const message = typeof (body as { message?: unknown })?.message === "string" ? (body as { message: string }).message : "";
  if (!message.trim()) {
    return NextResponse.json({ error: "Ask a question about a product or budget." }, { status: 400 });
  }
  if (message.length > 500) {
    return NextResponse.json({ error: "Please keep questions under 500 characters." }, { status: 400 });
  }

  const reply = answerShoppingQuery(message);
  return NextResponse.json(reply, { headers: { "Cache-Control": "no-store" } });
}
