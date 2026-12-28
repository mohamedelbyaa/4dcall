// @vitest-environment node
import { describe, expect, it } from "vitest";
import { checkDemoGate, withNoindex } from "./demo-gate";

const PASSWORD = "s3cret:كلمة";

function request(password?: string) {
  const headers = new Headers();
  if (password !== undefined) {
    const bytes = new TextEncoder().encode(`demo:${password}`);
    headers.set("Authorization", `Basic ${btoa(String.fromCharCode(...bytes))}`);
  }
  return new Request("https://demo.test/ar/chat", { headers });
}

describe("checkDemoGate", () => {
  it("asks for the password when none is sent", async () => {
    const response = await checkDemoGate(request(), { DEMO_PASSWORD: PASSWORD });
    expect(response?.status).toBe(401);
    expect(response?.headers.get("WWW-Authenticate")).toContain("Basic");
  });

  it("refuses a wrong or empty password", async () => {
    for (const wrong of ["", "nope", `${PASSWORD}x`]) {
      const response = await checkDemoGate(request(wrong), {
        DEMO_PASSWORD: PASSWORD,
      });
      expect(response?.status).toBe(401);
    }
  });

  it("refuses a malformed header", async () => {
    for (const value of ["Basic %%%", "Basic", "Bearer abc", "Basic YWJj"]) {
      const response = await checkDemoGate(
        new Request("https://demo.test/", { headers: { Authorization: value } }),
        { DEMO_PASSWORD: PASSWORD },
      );
      expect(response?.status).toBe(401);
    }
  });

  it("lets the right password through, with colons and Arabic in it", async () => {
    expect(await checkDemoGate(request(PASSWORD), { DEMO_PASSWORD: PASSWORD })).toBeNull();
  });

  it("stays closed when the secret is missing or empty", async () => {
    expect((await checkDemoGate(request(""), {}))?.status).toBe(503);
    expect((await checkDemoGate(request(""), { DEMO_PASSWORD: "" }))?.status).toBe(503);
  });

  it("is skipped only when explicitly off", async () => {
    expect(await checkDemoGate(request(), { DEMO_GATE: "off" })).toBeNull();
  });
});

describe("withNoindex", () => {
  it("adds the header and keeps status and headers", () => {
    const response = withNoindex(new Response(null, { status: 307, headers: { Location: "/ar" } }));
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    expect(response.status).toBe(307);
    expect(response.headers.get("Location")).toBe("/ar");
  });
});
