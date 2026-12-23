import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LinkableChannel } from "../lib/types";
import { linkAccount, unlinkAccount } from "./accounts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const link = async (handle: string, name: string, channel: LinkableChannel = "messenger") => {
  const result = linkAccount(channel, handle, name);
  await vi.runAllTimersAsync();
  return result;
};

describe("linkAccount", () => {
  it("keeps an account on one contact until it is unlinked", async () => {
    const first = await link(" NouraSaad ", "Noura");
    expect(first.status).toBe("linked");
    expect(await link("@nourasaad", "Ali")).toMatchObject({
      status: "taken",
      contactName: "Noura",
    });
    if (first.status === "linked") unlinkAccount(first.account.id);
    expect((await link("@nourasaad", "Ali")).status).toBe("linked");
  });

  it("matches the exact handle on the same channel only", async () => {
    expect((await link("noura", "Noura")).status).toBe("notFound");
    expect((await link("@", "Noura")).status).toBe("notFound");
    expect((await link("@khalid.yasser", "Khalid", "instagram")).status).toBe("notFound");
  });
});
