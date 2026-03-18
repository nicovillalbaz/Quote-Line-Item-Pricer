# Quote Line Item Pricer

A small technical exercise built with React, TypeScript, Vite, and Vitest.

- A pure pricing function calculates subtotal, waste cost, overhead cost, margin, and grand total in cents.
- A small React component renders the pricing breakdown.
- Unit tests cover the pricing logic.
- Component tests cover the rendered UI output.

## Setup and Run

```bash
npm install
npm run dev
npm run build
npm test
npm run test:run
```

## Business Rules

- `subtotal = quantity * unitPriceCents`
- `wasteCost = round(subtotal * wasteFactorPct / 100)`
- `overheadCost = round((subtotal + wasteCost) * overheadPct / 100)`
- `margin = round((subtotal + wasteCost + overheadCost) * marginPct / 100)`
- `grandTotal = subtotal + wasteCost + overheadCost + margin`

## Validation Rules

- All numeric inputs must be finite.
- All numeric inputs must be non-negative.
- Invalid inputs throw an error.

## Testing

- Pricing logic is covered with Vitest.
- Component rendering is tested with React Testing Library.
