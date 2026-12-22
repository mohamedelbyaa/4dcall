import { describe, expect, it } from "vitest";
import { phoneMatches } from "./phone";

const phone = "+966559876543";

describe("phoneMatches", () => {
  it("matches local, international and formatted input", () => {
    for (const q of ["0559876543", "055 987", "+966 55 987 6543", "00966559876543", "6543"]) {
      expect(phoneMatches(phone, q)).toBe(true);
    }
  });

  it("ignores other numbers, text and fewer than 3 digits", () => {
    for (const q of ["0501234567", "Noura", "order 4", "05"]) {
      expect(phoneMatches(phone, q)).toBe(false);
    }
  });
});
