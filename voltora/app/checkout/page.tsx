import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutClient } from "@/components/checkout/checkout-client";
import { Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Secure checkout with guest ordering, GST invoicing and multiple payment options.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap py-10">
          <Skeleton className="h-8 w-56" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <Skeleton className="h-96" />
            <Skeleton className="h-72" />
          </div>
        </div>
      }
    >
      <CheckoutClient />
    </Suspense>
  );
}
