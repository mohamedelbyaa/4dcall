import { describe, expect, it } from "vitest";
import { blocks, contacts } from "../data/mock-data";
import { noEdits, withBlockEdits, withEdits } from "./contacts-store";
import { blockRows, filterBlocks, filterContacts, paginate } from "./filter";

const none = { q: "", creator: null, company: null, stage: null, channel: null, tag: null };
const names = (patch: Partial<Parameters<typeof filterContacts>[1]>) =>
  filterContacts(contacts, { ...none, ...patch }).map((c) => c.name);

describe("filterContacts", () => {
  it("finds a contact by name, company, email and any way of writing the phone", () => {
    for (const q of ["noura alq", "noura@riyadh", "0552041187", "+966 55 204 1187"])
      expect(names({ q })).toEqual(["Noura Alqahtani"]);
    expect(names({ q: "القحطاني" })).toContain("نورة القحطاني");
    const colleagues = filterContacts(contacts, { ...none, q: "riyadh retail" });
    expect(new Set(colleagues.map((c) => c.company))).toEqual(new Set(["Riyadh Retail Co."]));
    expect(names({ q: "nobody" })).toEqual([]);
  });

  it("applies every filter together", () => {
    const found = filterContacts(contacts, {
      ...none,
      stage: "activeCustomer",
      channel: "instagram",
    });
    expect(found.map((c) => c.name)).toContain("Noura Alqahtani");
    expect(found.every((c) => c.stage === "activeCustomer" && c.accounts.instagram)).toBe(true);
  });
});

describe("filterBlocks", () => {
  const rows = blockRows(blocks, contacts);
  it("searches numbers that aren't contacts, and filters by reason", () => {
    const all = { q: "", reason: null, by: null, channel: null };
    expect(filterBlocks(rows, { ...all, q: "059300" })).toHaveLength(1);
    expect(filterBlocks(rows, { ...all, reason: "spam" })).toHaveLength(2);
  });
});

describe("paginate", () => {
  const list = Array.from({ length: 26 }, (_, i) => i);
  it("cuts the list and keeps the page inside it", () => {
    expect(paginate(list, 1)).toMatchObject({ from: 1, to: 10, pageCount: 3 });
    expect(paginate(list, 99)).toMatchObject({ page: 3, from: 21, to: 26 });
    expect(paginate(list, -4).page).toBe(1);
    expect(paginate([], 1)).toMatchObject({ rows: [], from: 0, to: 0, pageCount: 1 });
  });
});

describe("session edits", () => {
  it("adds new contacts first, edits in place, and hides deleted ones", () => {
    const edited = { ...contacts[1], name: "Edited" };
    const added = { ...contacts[0], id: "x", name: "Added" };
    const list = withEdits(contacts, {
      saved: { [edited.id]: edited, x: added },
      deleted: [contacts[0].id],
    });
    expect(list.slice(0, 2).map((c) => c.name)).toEqual(["Added", "Edited"]);
    expect(list).toHaveLength(contacts.length);
  });

  it("keeps the number blocked after its contact is deleted", () => {
    const left = contacts.filter((c) => c.id !== blocks[0].contactId);
    const row = blockRows(withBlockEdits(blocks, noEdits), left)[0];
    expect(row).toMatchObject({ contact: null, phone: blocks[0].phone });
  });
});
