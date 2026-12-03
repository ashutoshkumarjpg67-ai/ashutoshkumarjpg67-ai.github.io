export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING = 99;
export const EXPRESS_SHIPPING = 249;
export const COD_FEE = 49;
export const MAX_QTY_PER_LINE = 10;

export const paymentLabels: Record<string, { label: string; description: string }> = {
  upi: { label: "UPI", description: "Google Pay, PhonePe, Paytm and any UPI app" },
  card: { label: "Credit / debit card", description: "Visa, Mastercard, RuPay and Amex" },
  netbanking: { label: "Net banking", description: "All major Indian banks" },
  wallet: { label: "Wallet", description: "Paytm, Mobikwik and Amazon Pay" },
  emi: { label: "EMI", description: "No-cost and standard EMI on eligible cards" },
  cod: { label: "Cash on delivery", description: "Pay the courier when it arrives" },
};

export const orderStatusFlow = [
  "Pending",
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for delivery",
  "Delivered",
] as const;
