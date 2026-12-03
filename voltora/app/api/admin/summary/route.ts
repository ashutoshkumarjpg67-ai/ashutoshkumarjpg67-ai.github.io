import { NextResponse } from "next/server";
import { orderStats, listOrders, listCustomers, listInventory, listMovements } from "@/lib/store";
import { coupons } from "@/lib/data/coupons";

/**
 * Demo admin data endpoint. There is no authentication in this build because no
 * identity provider is configured; production must gate this route behind staff
 * auth and a role check (admin:read) before returning customer data.
 */
export async function GET() {
  return NextResponse.json(
    {
      demo: true,
      stats: orderStats(),
      orders: listOrders().slice(0, 40),
      customers: listCustomers(),
      inventory: listInventory(),
      movements: listMovements(12),
      coupons,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
