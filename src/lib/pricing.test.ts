import { describe, expect, it } from "vitest";
import { calculateTotals } from "./pricing";

describe("calculateTotals", () => {
  it("multiplies price by quantity for the subtotal", () => {
    expect(calculateTotals([{ price: 450, quantity: 2 }, { price: 180, quantity: 1 }]).subtotal).toBe(1080);
  });

  it("adds 5% GST and 10% service charge to the total", () => {
    const t = calculateTotals([{ price: 1000, quantity: 1 }]);
    expect(t.gst).toBe(50);
    expect(t.service).toBe(100);
    expect(t.total).toBe(1150);
  });

  it("returns zero for an empty cart", () => {
    expect(calculateTotals([]).total).toBe(0);
  });
});
