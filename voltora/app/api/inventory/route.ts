import { NextResponse } from "next/server";
import { adjustInventory, listInventory, listMovements } from "@/lib/store";
import { rateLimit, clientKey } from "@/lib/rate-limit";

/**
 * Demo inventory endpoint. Production: staff auth + role check before reads or
 * adjustments, and stock writes inside a database transaction.
 */
export async function GET() {
  return NextResponse.json(
    { inventory: listInventory(), movements: listMovements(20) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request) {
  const limit = rateLimit(clientKey(request, "inventory"), 30, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Too many adjustments." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const slug = String(body.slug ?? "");
  const delta = Number(body.delta);
  const reason = String(body.reason ?? "").trim().slice(0, 120) || "Manual adjustment";

  const result = adjustInventory(slug, delta, reason);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

  return NextResponse.json({ ok: true, inventory: listInventory() });
}
