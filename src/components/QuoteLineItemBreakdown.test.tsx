import type { QuoteLineItemBreakdown as QuoteLineItemBreakdownData } from "../types/quoteLineItem";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QuoteLineItemBreakdown } from "./QuoteLineItemBreakdown";

function createBreakdown(): QuoteLineItemBreakdownData {
  return {
    subtotal: 5000,
    wasteCost: 500,
    overheadCost: 275,
    margin: 1155,
    grandTotal: 6930,
  };
}

describe("QuoteLineItemBreakdown", () => {
  it("renders the component heading", () => {
    render(<QuoteLineItemBreakdown breakdown={createBreakdown()} />);

    expect(
      screen.getByRole("heading", { name: /quote line item breakdown/i }),
    ).toBeInTheDocument();
  });

  it("renders the calculated pricing breakdown", () => {
    render(<QuoteLineItemBreakdown breakdown={createBreakdown()} />);

    const table = screen.getByRole("table");
    const tableQueries = within(table);

    expect(
      tableQueries.getByRole("rowheader", { name: "Subtotal" }),
    ).toBeVisible();
    expect(tableQueries.getByText("5000 cents")).toBeInTheDocument();
    expect(
      tableQueries.getByRole("rowheader", { name: "Waste Cost" }),
    ).toBeVisible();
    expect(tableQueries.getByText("500 cents")).toBeInTheDocument();
    expect(
      tableQueries.getByRole("rowheader", { name: "Overhead Cost" }),
    ).toBeVisible();
    expect(tableQueries.getByText("275 cents")).toBeInTheDocument();
    expect(
      tableQueries.getByRole("rowheader", { name: "Margin" }),
    ).toBeVisible();
    expect(tableQueries.getByText("1155 cents")).toBeInTheDocument();
    expect(
      tableQueries.getByRole("rowheader", { name: "Grand Total" }),
    ).toBeVisible();
    expect(tableQueries.getByText("6930 cents")).toBeInTheDocument();
  });
});
