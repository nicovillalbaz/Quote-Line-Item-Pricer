import type { QuoteLineItemBreakdown as QuoteLineItemBreakdownData } from "../types/quoteLineItem";

type QuoteLineItemBreakdownProps = {
  breakdown: QuoteLineItemBreakdownData;
};

function formatCents(value: number) {
  return `${value} cents`;
}

function formatMajorUnitPreview(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

export function QuoteLineItemBreakdown({
  breakdown,
}: QuoteLineItemBreakdownProps) {
  const rows = [
    { label: "Subtotal", value: breakdown.subtotal },
    { label: "Waste Cost", value: breakdown.wasteCost },
    { label: "Overhead Cost", value: breakdown.overheadCost },
    { label: "Margin", value: breakdown.margin },
  ];

  return (
    <section aria-labelledby="quote-line-item-breakdown-title">
      <div
        style={{
          marginBottom: "1.15rem",
          paddingBottom: "1rem",
          borderBottom: "1px solid #e2e8f0",
          display: "grid",
          gap: "0.35rem",
        }}
      >
        <h2
          id="quote-line-item-breakdown-title"
          style={{ margin: 0, fontSize: "1.35rem" }}
        >
          Quote line item breakdown
        </h2>
        <p style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>
          Live totals update as you change the inputs. Cents remain the primary
          display format.
        </p>
      </div>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th
                scope="row"
                style={{
                  borderBottom: "1px solid #e2e8f0",
                  padding: "0.95rem 1rem 0.95rem 0",
                  textAlign: "left",
                  fontWeight: 600,
                  color: "#334155",
                }}
              >
                {row.label}
              </th>
              <td
                style={{
                  borderBottom: "1px solid #e2e8f0",
                  padding: "0.95rem 0",
                  textAlign: "right",
                  fontWeight: 600,
                }}
              >
                <div>{formatCents(row.value)}</div>
                <div
                  style={{
                    marginTop: "0.2rem",
                    fontSize: "0.85rem",
                    fontWeight: 500,
                    color: "#64748b",
                  }}
                >
                  {formatMajorUnitPreview(row.value)} major units
                </div>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th
              scope="row"
              style={{
                padding: "1.25rem 1rem 0 0",
                textAlign: "left",
                fontSize: "0.95rem",
                color: "#0f172a",
              }}
            >
              <strong>Grand Total</strong>
            </th>
            <td
              style={{
                paddingTop: "1.25rem",
                textAlign: "right",
              }}
            >
              <strong
                style={{
                  display: "inline-block",
                  borderRadius: "999px",
                  background:
                    "linear-gradient(135deg, #e0e7ff 0%, #eef2ff 100%)",
                  color: "#312e81",
                  padding: "0.55rem 0.9rem",
                  fontSize: "1.2rem",
                  lineHeight: 1,
                  boxShadow: "0 12px 24px rgba(79, 70, 229, 0.12)",
                }}
              >
                {formatCents(breakdown.grandTotal)}
              </strong>
              <div
                style={{
                  marginTop: "0.45rem",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  color: "#64748b",
                }}
              >
                {formatMajorUnitPreview(breakdown.grandTotal)} major units
              </div>
            </td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
