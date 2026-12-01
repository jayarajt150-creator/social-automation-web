import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiKeyInput } from "./api-key-input";

describe("ApiKeyInput", () => {
  it("shows only last 4 characters for saved key", () => {
    render(<ApiKeyInput value="" onChange={vi.fn()} configuredLast4="9K2F" />);
    expect(screen.getByText("Saved key ending in 9K2F")).toBeInTheDocument();
    expect(screen.queryByText(/sk-mock/i)).not.toBeInTheDocument();
  });

  it("does not render saved last4 when user is typing a new key", () => {
    render(<ApiKeyInput value="AIzaNewKeyValue123456" onChange={vi.fn()} configuredLast4="9K2F" />);
    expect(screen.queryByText("Saved key ending in 9K2F")).not.toBeInTheDocument();
  });
});
