import { NextResponse } from "next/server";
import { deliveryDate, pincodeIsServiceable } from "@/lib/format";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pincode = (searchParams.get("pincode") ?? "").trim();

  if (!/^\d{6}$/.test(pincode)) {
    return NextResponse.json({ ok: false, error: "Enter a 6-digit PIN code." }, { status: 400 });
  }

  const result = pincodeIsServiceable(pincode);
  if (!result.ok) {
    return NextResponse.json({
      ok: false,
      pincode,
      message: "We do not deliver to this PIN code yet. Try a nearby area or choose a different address.",
    });
  }

  const standardDate = deliveryDate(result.etaDays);
  const expressDate = deliveryDate(Math.max(1, result.etaDays - 1));

  return NextResponse.json({
    ok: true,
    pincode,
    etaDays: result.etaDays,
    standardDate,
    expressDate,
    codAvailable: true,
    installationAvailable: true,
    message: `Deliverable by ${standardDate}. Express available by ${expressDate}.`,
  });
}
