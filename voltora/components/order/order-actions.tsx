"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Printer, RotateCcw, XCircle } from "lucide-react";
import type { OrderStatus } from "@/lib/types";
import { useToast } from "@/components/providers";
import { Button } from "@/components/ui";

export function OrderActions({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const router = useRouter();
  const { push } = useToast();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState<null | "Cancelled" | "Returned">(null);

  const cancellable = ["Pending", "Confirmed", "Processing", "Packed"].includes(status);
  const returnable = status === "Delivered";

  const update = async (next: OrderStatus) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not update the order.");
      push(next === "Cancelled" ? "Order cancelled. Stock released." : "Return requested. Pickup will be scheduled.", "success");
      setConfirming(null);
      router.refresh();
    } catch (error) {
      push(error instanceof Error ? error.message : "Could not update the order.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="size-3.5" /> Invoice
        </Button>
        {returnable && (
          <Button variant="outline" size="sm" onClick={() => setConfirming("Returned")}>
            <RotateCcw className="size-3.5" /> Request return
          </Button>
        )}
        {cancellable && (
          <Button variant="outline" size="sm" onClick={() => setConfirming("Cancelled")} className="text-danger">
            <XCircle className="size-3.5" /> Cancel order
          </Button>
        )}
      </div>

      {confirming && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-ink-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-panel">
            <h2 className="text-lg font-semibold">
              {confirming === "Cancelled" ? "Cancel this order?" : "Request a return?"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink-500">
              {confirming === "Cancelled"
                ? "Stock is released immediately. In a live build the refund is initiated to the original payment method."
                : "A pickup will be scheduled and the refund is processed after the item is received at the warehouse."}
            </p>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirming(null)}>
                Keep order
              </Button>
              <Button
                variant={confirming === "Cancelled" ? "danger" : "primary"}
                className="flex-1"
                disabled={busy}
                onClick={() => update(confirming)}
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : "Confirm"}
              </Button>
            </div>
            <p className="mt-3 text-[10px] leading-4 text-ink-400">
              Demo note: this action is not protected by customer authentication in this build. Production requires a
              verified session before any order mutation.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
