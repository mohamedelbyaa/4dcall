import { describe, expect, it } from "vitest";
import { paginate, withSaved } from "./list";

describe("paginate", () => {
  const list = Array.from({ length: 26 }, (_, i) => i);
  it("cuts the list and keeps the page inside it", () => {
    expect(paginate(list, 1)).toMatchObject({ from: 1, to: 10, pageCount: 3 });
    expect(paginate(list, 99)).toMatchObject({ page: 3, from: 21, to: 26 });
    expect(paginate(list, -4).page).toBe(1);
    expect(paginate([], 1)).toMatchObject({ rows: [], from: 0, to: 0, pageCount: 1 });
  });
});

it("withSaved puts new records first and edited ones in place", () => {
  const list = [
    { id: "a", n: 1 },
    { id: "b", n: 1 },
  ];
  const saved = { b: { id: "b", n: 2 }, c: { id: "c", n: 1 }, d: { id: "d", n: 1 } };
  expect(withSaved(list, saved)).toEqual([saved.d, saved.c, list[0], saved.b]);
});
