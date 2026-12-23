import { describe, expect, it } from "vitest";
import { connectSchema, maskToken } from "./connect-form";

describe("connectSchema", () => {
  const valid = { name: "Northstar", pageId: "1048", token: "EAAGabc" };

  it("accepts complete details and trims pasted spaces", () => {
    expect(connectSchema.parse({ ...valid, token: "  EAAGabc\n" })).toEqual(valid);
  });

  it("rejects a Page ID that is not a number, and empty fields", () => {
    expect(connectSchema.safeParse({ ...valid, pageId: "my-page" }).success).toBe(false);
    expect(connectSchema.safeParse({ ...valid, name: "  " }).success).toBe(false);
  });
});

describe("maskToken", () => {
  it("shows only the ends of a long token and nothing of a short one", () => {
    expect(maskToken("EAAGsecretsecretZx9")).toMatch(/^EAAG•+Zx9$/);
    expect(maskToken("EAAGshort")).toMatch(/^•+$/);
  });
});
