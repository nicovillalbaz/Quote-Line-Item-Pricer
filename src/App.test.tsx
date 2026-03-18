import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

describe("App", () => {
  it("renders the page title, editable inputs, and default breakdown", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /quote line item pricer/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Quantity")).toHaveDisplayValue("10");
    expect(screen.getByLabelText("Unit Price (cents)")).toHaveDisplayValue(
      "500",
    );
    expect(screen.getByLabelText("Waste Factor (%)")).toHaveDisplayValue("10");
    expect(screen.getByLabelText("Overhead (%)")).toHaveDisplayValue("5");
    expect(screen.getByLabelText("Margin (%)")).toHaveDisplayValue("20");

    const table = screen.getByRole("table");
    const tableQueries = within(table);

    expect(tableQueries.getByText("5000 cents")).toBeInTheDocument();
    expect(tableQueries.getByText("6930 cents")).toBeInTheDocument();
  });

  it("updates the breakdown when the input values change", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText("Unit Price (cents)"), {
      target: { value: "600" },
    });

    const table = screen.getByRole("table");
    const tableQueries = within(table);

    expect(tableQueries.getByText("6000 cents")).toBeInTheDocument();
    expect(tableQueries.getByText("600 cents")).toBeInTheDocument();
    expect(tableQueries.getByText("330 cents")).toBeInTheDocument();
    expect(tableQueries.getByText("1386 cents")).toBeInTheDocument();
    expect(tableQueries.getByText("8316 cents")).toBeInTheDocument();
  });

  it("resets the inputs back to the default sample values", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText("Quantity"), {
      target: { value: "3" },
    });

    fireEvent.click(screen.getByRole("button", { name: /reset to defaults/i }));

    expect(screen.getByLabelText("Quantity")).toHaveDisplayValue("10");
    expect(screen.getByLabelText("Unit Price (cents)")).toHaveDisplayValue(
      "500",
    );
    expect(screen.getByLabelText("Waste Factor (%)")).toHaveDisplayValue("10");
    expect(screen.getByLabelText("Overhead (%)")).toHaveDisplayValue("5");
    expect(screen.getByLabelText("Margin (%)")).toHaveDisplayValue("20");
  });

  it("copies the current breakdown summary to the clipboard", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /copy breakdown/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        "Quote Line Item Breakdown\n\nQuantity: 10\nUnit Price (cents): 500\nWaste Factor (%): 10%\nOverhead (%): 5%\nMargin (%): 20%\n\nSubtotal: 5000 cents\nWaste Cost: 500 cents\nOverhead Cost: 275 cents\nMargin: 1155 cents\nGrand Total: 6930 cents",
      );
    });

    expect(await screen.findByText("Copied to clipboard")).toBeInTheDocument();
  });

  it("shows a fallback error when copying fails", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Clipboard error"));

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /copy breakdown/i }));

    expect(
      await screen.findByText("Unable to copy to clipboard."),
    ).toBeInTheDocument();
  });

  it("shows an inline error instead of crashing for invalid values", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText("Quantity"), {
      target: { value: "-1" },
    });

    expect(screen.getByText("Must be 0 or more.")).toBeInTheDocument();
    expect(
      screen.getByText(/enter valid non-negative numbers to see the pricing breakdown/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
