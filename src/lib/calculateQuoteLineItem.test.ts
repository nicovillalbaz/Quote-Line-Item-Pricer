import type { QuoteLineItemInput } from "../types/quoteLineItem";
import { describe, expect, it } from "vitest";
import { calculateQuoteLineItem } from "./calculateQuoteLineItem";

function createInput(
  overrides: Partial<QuoteLineItemInput> = {},
): QuoteLineItemInput {
  return {
    quantity: 1,
    unitPriceCents: 100,
    wasteFactorPct: 0,
    overheadPct: 0,
    marginPct: 0,
    ...overrides,
  };
}

describe("calculateQuoteLineItem", () => {
  it("calculates a normal quote line item breakdown", () => {
    expect(
      calculateQuoteLineItem(
        createInput({
          quantity: 10,
          unitPriceCents: 500,
          wasteFactorPct: 10,
          overheadPct: 5,
          marginPct: 20,
        }),
      ),
    ).toEqual({
      subtotal: 5000,
      wasteCost: 500,
      overheadCost: 275,
      margin: 1155,
      grandTotal: 6930,
    });
  });

  it("returns only subtotal when all percentages are zero", () => {
    expect(
      calculateQuoteLineItem(
        createInput({
          quantity: 4,
          unitPriceCents: 250,
          wasteFactorPct: 0,
          overheadPct: 0,
          marginPct: 0,
        }),
      ),
    ).toEqual({
      subtotal: 1000,
      wasteCost: 0,
      overheadCost: 0,
      margin: 0,
      grandTotal: 1000,
    });
  });

  it("returns zero totals when quantity is zero", () => {
    expect(
      calculateQuoteLineItem(
        createInput({
          quantity: 0,
          unitPriceCents: 500,
          wasteFactorPct: 10,
          overheadPct: 5,
          marginPct: 20,
        }),
      ),
    ).toEqual({
      subtotal: 0,
      wasteCost: 0,
      overheadCost: 0,
      margin: 0,
      grandTotal: 0,
    });
  });

  it("rounds fractional percentage results at each step", () => {
    expect(
      calculateQuoteLineItem(
        createInput({
          quantity: 1,
          unitPriceCents: 999,
          wasteFactorPct: 12.5,
          overheadPct: 7.5,
          marginPct: 10.5,
        }),
      ),
    ).toEqual({
      subtotal: 999,
      wasteCost: 125,
      overheadCost: 84,
      margin: 127,
      grandTotal: 1335,
    });
  });

  it("throws for negative input values", () => {
    expect(() =>
      calculateQuoteLineItem(
        createInput({
          quantity: -1,
        }),
      ),
    ).toThrowError(
      "quantity must be a finite number greater than or equal to 0",
    );
  });

  it("throws for non-finite input values", () => {
    expect(() =>
      calculateQuoteLineItem(
        createInput({
          unitPriceCents: Number.POSITIVE_INFINITY,
        }),
      ),
    ).toThrowError(
      "unitPriceCents must be a finite number greater than or equal to 0",
    );
  });

  it("throws for NaN input values", () => {
    expect(() =>
      calculateQuoteLineItem(
        createInput({
          marginPct: Number.NaN,
        }),
      ),
    ).toThrowError(
      "marginPct must be a finite number greater than or equal to 0",
    );
  });

  it("does not rely on legacy placeholder fields", () => {
    expect(
      calculateQuoteLineItem(
        createInput({
          quantity: 2,
          unitPriceCents: 50,
          wasteFactorPct: 0,
          overheadPct: 0,
          marginPct: 0,
        }),
      ),
    ).toEqual({
      subtotal: 100,
      wasteCost: 0,
      overheadCost: 0,
      margin: 0,
      grandTotal: 100,
    });
  });
});
