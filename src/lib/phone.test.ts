import { describe, expect, it } from "vitest";
import { parsePhone, phoneMatches } from "./phone";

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

describe("parsePhone", () => {
  it("saves every way of writing a Saudi number the same way", () => {
    for (const q of [
      "0559876543",
      "559876543",
      "055 987 6543",
      "966559876543",
      "00966559876543",
      "+966 55-987-6543",
      "٠٥٥٩٨٧٦٥٤٣",
    ]) {
      expect(parsePhone(q)).toEqual({ e164: phone });
    }
  });

  it("keeps other countries and says what is wrong", () => {
    expect(parsePhone("+201001234567")).toEqual({ e164: "+201001234567" });
    expect(parsePhone("05598")).toEqual({ problem: "tooShort" });
    expect(parsePhone("Noura")).toEqual({ problem: "invalid" });
    expect(parsePhone("9.66551E+11")).toEqual({ problem: "invalid" });
  });
});
