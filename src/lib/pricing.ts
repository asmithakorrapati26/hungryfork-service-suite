import type { Totals } from "./types";

/** GST charged on the food & drink subtotal. */
export const GST_RATE = 0.05;
/** Service charge added to the subtotal. */
export const SERVICE_RATE = 0.1;

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateTotals(lines: { price: number; quantity: number }[]): Totals {
  const subtotal = round2(lines.reduce((sum, l) => sum + l.price * Math.max(0, l.quantity), 0));
  const gst = round2(subtotal * GST_RATE);
  const service = round2(subtotal * SERVICE_RATE);
  return { subtotal, gst, service, total: round2(subtotal + gst + service) };
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatINR = (n: number) => inr.format(n);
