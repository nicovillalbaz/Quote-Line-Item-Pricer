export interface QuoteLineItemInput {
  quantity: number;
  unitPriceCents: number;
  wasteFactorPct: number;
  overheadPct: number;
  marginPct: number;
}

export interface QuoteLineItemBreakdown {
  subtotal: number;
  wasteCost: number;
  overheadCost: number;
  margin: number;
  grandTotal: number;
}
