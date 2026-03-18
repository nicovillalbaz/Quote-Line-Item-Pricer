import { useEffect, useState } from "react";
import { QuoteLineItemBreakdown } from "./components/QuoteLineItemBreakdown";
import { calculateQuoteLineItem } from "./lib/calculateQuoteLineItem";
import type { QuoteLineItemInput } from "./types/quoteLineItem";

type QuoteLineItemFieldName = keyof QuoteLineItemInput;

type QuoteLineItemFormValues = Record<QuoteLineItemFieldName, string>;

type LabeledNumberInputProps = {
  description: string;
  error?: string;
  label: string;
  name: QuoteLineItemFieldName;
  onChange: (name: QuoteLineItemFieldName, value: string) => void;
  step: string;
  value: string;
};

type CopyFeedback = {
  message: string;
  tone: "error" | "success";
};

const defaultValues: QuoteLineItemInput = {
  quantity: 10,
  unitPriceCents: 500,
  wasteFactorPct: 10,
  overheadPct: 5,
  marginPct: 20,
};

const defaultFormValues: QuoteLineItemFormValues = {
  quantity: String(defaultValues.quantity),
  unitPriceCents: String(defaultValues.unitPriceCents),
  wasteFactorPct: String(defaultValues.wasteFactorPct),
  overheadPct: String(defaultValues.overheadPct),
  marginPct: String(defaultValues.marginPct),
};

const cardStyle = {
  backgroundColor: "#ffffff",
  border: "1px solid #dbe4f0",
  borderRadius: "1.4rem",
  boxShadow: "0 24px 56px rgba(15, 23, 42, 0.08)",
  padding: "1.85rem",
} as const;

const visuallyHiddenStyle = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

function validateNumericInput(value: string): string | undefined {
  if (value.trim() === "") {
    return "Enter a value.";
  }

  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return "Enter a finite number.";
  }

  if (parsedValue < 0) {
    return "Must be 0 or more.";
  }

  return undefined;
}

function createBreakdownSummary(input: QuoteLineItemInput) {
  const breakdown = calculateQuoteLineItem(input);

  return [
    "Quote Line Item Breakdown",
    "",
    `Quantity: ${input.quantity}`,
    `Unit Price (cents): ${input.unitPriceCents}`,
    `Waste Factor (%): ${input.wasteFactorPct}%`,
    `Overhead (%): ${input.overheadPct}%`,
    `Margin (%): ${input.marginPct}%`,
    "",
    `Subtotal: ${breakdown.subtotal} cents`,
    `Waste Cost: ${breakdown.wasteCost} cents`,
    `Overhead Cost: ${breakdown.overheadCost} cents`,
    `Margin: ${breakdown.margin} cents`,
    `Grand Total: ${breakdown.grandTotal} cents`,
  ].join("\n");
}

function LabeledNumberInput({
  description,
  error,
  label,
  name,
  onChange,
  step,
  value,
}: LabeledNumberInputProps) {
  const errorId = `${name}-error`;

  return (
    <div
      style={{
        display: "grid",
        gap: "0.45rem",
        alignContent: "start",
        padding: "0.95rem",
        borderRadius: "1rem",
        border: error ? "1px solid #fecaca" : "1px solid #e2e8f0",
        backgroundColor: error ? "#fff7f7" : "#f8fafc",
      }}
    >
      <div style={{ display: "grid", gap: "0.15rem" }}>
        <label
          htmlFor={name}
          style={{
            fontSize: "0.95rem",
            fontWeight: 700,
            color: "#0f172a",
            letterSpacing: "0.01em",
          }}
        >
          {label}
        </label>
        <span style={{ fontSize: "0.84rem", color: "#64748b", lineHeight: 1.5 }}>
          {description}
        </span>
      </div>
      <input
        id={name}
        name={name}
        type="number"
        inputMode="decimal"
        min="0"
        step={step}
        value={value}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(name, event.target.value)}
        style={{
          width: "100%",
          borderRadius: "0.9rem",
          border: error ? "1px solid #dc2626" : "1px solid #cbd5e1",
          padding: "0.9rem 1rem",
          minHeight: "3.15rem",
          fontSize: "1rem",
          fontWeight: 600,
          backgroundColor: error ? "#fef2f2" : "#ffffff",
          color: "#0f172a",
          boxSizing: "border-box",
          boxShadow: error
            ? "0 0 0 3px rgba(220, 38, 38, 0.08)"
            : "0 1px 2px rgba(15, 23, 42, 0.03)",
        }}
      />
      {error ? (
        <p
          id={errorId}
          style={{ margin: 0, fontSize: "0.85rem", color: "#b91c1c" }}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

function App() {
  const [formValues, setFormValues] =
    useState<QuoteLineItemFormValues>(defaultFormValues);
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback | null>(null);

  const quantityError = validateNumericInput(formValues.quantity);
  const unitPriceCentsError = validateNumericInput(formValues.unitPriceCents);
  const wasteFactorPctError = validateNumericInput(formValues.wasteFactorPct);
  const overheadPctError = validateNumericInput(formValues.overheadPct);
  const marginPctError = validateNumericInput(formValues.marginPct);

  const hasFieldErrors = Boolean(
    quantityError ||
      unitPriceCentsError ||
      wasteFactorPctError ||
      overheadPctError ||
      marginPctError,
  );

  const parsedInput = hasFieldErrors
    ? null
    : {
        quantity: Number(formValues.quantity),
        unitPriceCents: Number(formValues.unitPriceCents),
        wasteFactorPct: Number(formValues.wasteFactorPct),
        overheadPct: Number(formValues.overheadPct),
        marginPct: Number(formValues.marginPct),
      };

  let breakdownError: string | undefined;
  let breakdown = null;

  if (parsedInput) {
    try {
      breakdown = calculateQuoteLineItem(parsedInput);
    } catch (error) {
      breakdownError =
        error instanceof Error ? error.message : "Unable to calculate pricing.";
    }
  }

  useEffect(() => {
    if (!copyFeedback) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setCopyFeedback(null);
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [copyFeedback]);

  const handleInputChange = (
    name: QuoteLineItemFieldName,
    value: string,
  ) => {
    setCopyFeedback(null);
    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
  };

  const handleReset = () => {
    setCopyFeedback(null);
    setFormValues(defaultFormValues);
  };

  const handleCopyBreakdown = async () => {
    if (!parsedInput) {
      setCopyFeedback({
        message: "Unable to copy to clipboard.",
        tone: "error",
      });
      return;
    }

    if (!navigator.clipboard?.writeText) {
      setCopyFeedback({
        message: "Clipboard copy is unavailable.",
        tone: "error",
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(createBreakdownSummary(parsedInput));
      setCopyFeedback({
        message: "Copied to clipboard",
        tone: "success",
      });
    } catch {
      setCopyFeedback({
        message: "Unable to copy to clipboard.",
        tone: "error",
      });
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(191, 219, 254, 0.45), transparent 28%), radial-gradient(circle at top right, rgba(199, 210, 254, 0.42), transparent 24%), linear-gradient(180deg, #f8fafc 0%, #eef2ff 46%, #f8fafc 100%)",
        color: "#0f172a",
        fontFamily: "system-ui, sans-serif",
        padding: "clamp(1.25rem, 3vw, 2.75rem) 1.25rem 3rem",
      }}
    >
      <div style={{ margin: "0 auto", maxWidth: "74rem" }}>
        <header style={{ marginBottom: "2.5rem", maxWidth: "54rem" }}>
          <p
            style={{
              margin: "0 0 0.5rem",
              color: "#4338ca",
              fontSize: "0.85rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            TECHNICAL EXERCISE
          </p>
          <h1
            style={{
              margin: 0,
              fontSize: "clamp(2.35rem, 4vw, 3.7rem)",
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          >
            Quote Line Item Pricer
          </h1>
          <p
            style={{
              margin: "0.9rem 0 0",
              maxWidth: "46rem",
              color: "#475569",
              lineHeight: 1.6,
              fontSize: "1.02rem",
            }}
          >
            Change the values to see the pricing breakdown update live.
          </p>
          <p
            style={{
              margin: "0.55rem 0 0",
              color: "#64748b",
              lineHeight: 1.5,
              fontSize: "0.95rem",
            }}
          >
            Technical exercise by Nicolas Villalba
          </p>
          <p
            style={{
              margin: "1.1rem 0 0",
              display: "inline-block",
              maxWidth: "46rem",
              borderRadius: "1rem",
              backgroundColor: "#ffffff",
              border: "1px solid #dbe4f0",
              color: "#475569",
              padding: "0.85rem 1rem",
              lineHeight: 1.6,
              fontSize: "0.92rem",
              boxShadow: "0 14px 30px rgba(15, 23, 42, 0.05)",
            }}
          >
            Primary pricing values are shown in cents, as required by the
            exercise. Secondary previews show the same amounts in major units
            for readability.
          </p>
        </header>

        <div
          style={{
            display: "grid",
            gap: "1.75rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            alignItems: "start",
          }}
        >
          <section style={cardStyle}>
            <div
              style={{
                marginBottom: "1.4rem",
                paddingBottom: "1rem",
                borderBottom: "1px solid #e2e8f0",
                display: "grid",
                gap: "0.35rem",
              }}
            >
              <h2 style={{ margin: "0 0 0.45rem", fontSize: "1.35rem" }}>
                Line Item Inputs
              </h2>
              <p style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>
                Enter non-negative values. Monetary amounts are stored in cents.
              </p>
            </div>

            <p
              style={{
                margin: "0 0 1.1rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                borderRadius: "999px",
                backgroundColor: "#eef2ff",
                color: "#4338ca",
                padding: "0.42rem 0.78rem",
                fontSize: "0.82rem",
                fontWeight: 700,
                letterSpacing: "0.03em",
                textTransform: "uppercase",
              }}
            >
              Live calculator
            </p>

            <form noValidate>
              <fieldset
                style={{
                  border: 0,
                  padding: 0,
                  margin: 0,
                  display: "grid",
                  gap: "1.1rem",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                }}
              >
                <legend style={visuallyHiddenStyle}>
                  Quote line item inputs
                </legend>
                <LabeledNumberInput
                  name="quantity"
                  label="Quantity"
                  description="How many units are included in the quote line item."
                  step="1"
                  value={formValues.quantity}
                  error={quantityError}
                  onChange={handleInputChange}
                />
                <LabeledNumberInput
                  name="unitPriceCents"
                  label="Unit Price (cents)"
                  description="Per-unit price entered in cents."
                  step="1"
                  value={formValues.unitPriceCents}
                  error={unitPriceCentsError}
                  onChange={handleInputChange}
                />
                <LabeledNumberInput
                  name="wasteFactorPct"
                  label="Waste Factor (%)"
                  description="Waste percentage applied to the subtotal."
                  step="0.01"
                  value={formValues.wasteFactorPct}
                  error={wasteFactorPctError}
                  onChange={handleInputChange}
                />
                <LabeledNumberInput
                  name="overheadPct"
                  label="Overhead (%)"
                  description="Overhead percentage applied after waste."
                  step="0.01"
                  value={formValues.overheadPct}
                  error={overheadPctError}
                  onChange={handleInputChange}
                />
                <LabeledNumberInput
                  name="marginPct"
                  label="Margin (%)"
                  description="Margin percentage applied after overhead."
                  step="0.01"
                  value={formValues.marginPct}
                  error={marginPctError}
                  onChange={handleInputChange}
                />
              </fieldset>
              <div style={{ marginTop: "1.25rem" }}>
                <button
                  type="button"
                  onClick={handleReset}
                  style={{
                    border: "1px solid #cbd5e1",
                    borderRadius: "0.9rem",
                    backgroundColor: "#f8fafc",
                    color: "#0f172a",
                    padding: "0.9rem 1rem",
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    boxShadow: "0 8px 18px rgba(15, 23, 42, 0.04)",
                  }}
                >
                  Reset to defaults
                </button>
              </div>
            </form>
          </section>

          <section style={cardStyle}>
            {breakdown ? (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.8rem",
                    flexWrap: "wrap",
                    marginBottom: "1rem",
                  }}
                >
                  <div aria-live="polite" style={{ minHeight: "1.25rem" }}>
                    {copyFeedback ? (
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.86rem",
                          fontWeight: 600,
                          color:
                            copyFeedback.tone === "success"
                              ? "#166534"
                              : "#b91c1c",
                        }}
                      >
                        {copyFeedback.message}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyBreakdown}
                    style={{
                      border: "1px solid #cbd5e1",
                      borderRadius: "999px",
                      backgroundColor: "#ffffff",
                      color: "#334155",
                      padding: "0.55rem 0.85rem",
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: "0 1px 2px rgba(15, 23, 42, 0.03)",
                    }}
                  >
                    Copy breakdown
                  </button>
                </div>
                <QuoteLineItemBreakdown breakdown={breakdown} />
              </>
            ) : (
              <section aria-labelledby="quote-line-item-breakdown-title">
                <h2 id="quote-line-item-breakdown-title">
                  Quote line item breakdown
                </h2>
                <p style={{ margin: 0, color: "#b91c1c", lineHeight: 1.6 }}>
                  {breakdownError ??
                    "Enter valid non-negative numbers to see the pricing breakdown."}
                </p>
              </section>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default App;
