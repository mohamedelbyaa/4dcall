import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CountBadge } from "./count-badge";

describe("CountBadge", () => {
  it("renders nothing at zero", () => {
    const { container } = render(<CountBadge count={0} label="0 unread" />);
    expect(container.innerHTML).toBe("");
  });

  it("caps the number but keeps the full label", () => {
    render(<CountBadge count={12} max={9} label="12 unread" />);
    expect(screen.getByLabelText("12 unread").textContent).toBe("9+");
  });

  it("is hidden from screen readers when the parent has the label", () => {
    const { container } = render(<CountBadge count={2} />);
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  });
});
