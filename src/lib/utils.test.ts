import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("keeps design-system text sizes next to text colours", () => {
    expect(cn("text-micro text-text-muted")).toBe("text-micro text-text-muted");
    expect(cn("text-mini", "text-h9")).toBe("text-h9");
  });
});
