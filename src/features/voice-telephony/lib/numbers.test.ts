import { beforeEach, describe, expect, it } from "vitest";
import { flows, numbers } from "../data/numbers";
import { buyNumber, getAvailableNumbers, releaseNumbers, updateNumbers } from "../services/numbers";
import { filterNumbers, numberStats, statusOf, type NumberFilters } from "./numbers";
import { noVoiceEdits, useVoiceStore } from "./voice-store";

const none: NumberFilters = { q: "", type: null, status: null, flow: null, city: null };
const find = (patch: Partial<NumberFilters>) =>
  filterNumbers(numbers, flows, { ...none, ...patch }).map((n) => n.phone);

beforeEach(() => useVoiceStore.setState(noVoiceEdits));

describe("numbers", () => {
  it("has one status: porting, then no flow, then paused", () => {
    const n = numbers[0];
    expect(statusOf(n)).toBe("live");
    expect(statusOf({ ...n, paused: true })).toBe("paused");
    expect(statusOf({ ...n, paused: true, flowId: null })).toBe("noFlow");
    expect(statusOf({ ...n, flowId: null, porting: true })).toBe("porting");
  });

  it("finds by local number, flow name and filters, busiest first", () => {
    expect(find({ q: "0112345678" })).toEqual(["+966112345678"]);
    expect(find({ q: "main sup" })).toEqual(["+966920012345"]);
    expect(find({ status: "noFlow" })).toEqual(["+966920098765"]);
    expect(find({ type: "local", city: "jeddah" })).toEqual(["+966123456789"]);
    expect(find({})[0]).toBe("+966920012345");
  });

  it("counts what the cards show", () => {
    expect(numberStats(numbers)).toEqual({
      total: 8,
      cities: 3,
      live: 5,
      noFlow: 1,
      porting: 1,
      callsToday: 635,
    });
  });
});

describe("numbers service", () => {
  const saved = () => useVoiceStore.getState().numbers;

  it("never changes a porting number, and refuses an unknown flow", async () => {
    const porting = numbers.find((n) => n.porting)!;
    await updateNumbers([porting.id, numbers[0].id], { paused: true });
    expect(Object.keys(saved())).toEqual([numbers[0].id]);
    await expect(updateNumbers([numbers[0].id], { flowId: "nope" })).rejects.toThrow();
  });

  it("sells a number once", async () => {
    const [offer] = await getAvailableNumbers();
    expect(await buyNumber(offer.phone, null)).toMatchObject({ ok: true });
    expect(await buyNumber(offer.phone, null)).toEqual({ ok: false, reason: "taken" });
  });

  it("releases", async () => {
    await releaseNumbers([numbers[1].id]);
    expect(useVoiceStore.getState().released).toEqual([numbers[1].id]);
  });
});
