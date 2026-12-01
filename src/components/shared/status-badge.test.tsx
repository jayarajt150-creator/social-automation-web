import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBadge } from "./status-badge";

const cases = [
  ["pending", "Pending"],
  ["in_progress", "In progress"],
  ["submitted", "Submitted"],
  ["succeeded", "Succeeded"],
  ["unknown", "Unknown"],
  ["failed", "Failed"],
] as const;

describe("StatusBadge", () => {
  it.each(cases)("maps %s to label %s", (status, label) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("always includes text, not color alone", () => {
    render(<StatusBadge status="failed" />);
    expect(screen.getByText("Failed")).toBeVisible();
  });
});
