import type {
  QuoteLineItemBreakdown,
  QuoteLineItemInput,
} from "../types/quoteLineItem";

function validateNonNegativeFiniteNumber(
  value: unknown,
  fieldName: string,
): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new Error(
      `${fieldName} must be a finite number greater than or equal to 0`,
    );
  }

  return value;
}

export function calculateQuoteLineItem(
  input: QuoteLineItemInput,
): QuoteLineItemBreakdown {
  const quantity = validateNonNegativeFiniteNumber(input.quantity, "quantity");
  const unitPriceCents = validateNonNegativeFiniteNumber(
    input.unitPriceCents,
    "unitPriceCents",
  );
  const wasteFactorPct = validateNonNegativeFiniteNumber(
    input.wasteFactorPct,
    "wasteFactorPct",
  );
  const overheadPct = validateNonNegativeFiniteNumber(
    input.overheadPct,
    "overheadPct",
  );
  const marginPct = validateNonNegativeFiniteNumber(
    input.marginPct,
    "marginPct",
  );

  const subtotal = quantity * unitPriceCents;
  const wasteCost = Math.round((subtotal * wasteFactorPct) / 100);
  const overheadCost = Math.round(
    ((subtotal + wasteCost) * overheadPct) / 100,
  );
  const margin = Math.round(
    ((subtotal + wasteCost + overheadCost) * marginPct) / 100,
  );
  const grandTotal = subtotal + wasteCost + overheadCost + margin;

  return {
    subtotal,
    wasteCost,
    overheadCost,
    margin,
    grandTotal,
  };
}
