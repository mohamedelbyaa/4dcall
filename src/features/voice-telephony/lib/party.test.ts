import { describe, expect, it } from "vitest";
import { contacts } from "../data/mock-data";
import { contactForNumber, searchContacts, toE164 } from "./party";

describe("party helpers", () => {
  it("turns KSA local numbers into E.164", () => {
    expect(toE164("0559876543")).toBe("+966559876543");
    expect(toE164("+966 55 987 6543")).toBe("+966559876543");
    expect(toE164("12")).toBeNull();
  });

  it("searches by name and by local or international number", () => {
    expect(searchContacts(contacts, "moh").map((c) => c.initials)).toEqual([
      "MA",
      "MA",
      "MS",
      "MH",
    ]);
    expect(searchContacts(contacts, "0559876")[0].name).toBe("Mohammed Alqahtani");
  });

  it("finds a contact from a partly typed number", () => {
    expect(contactForNumber(contacts, "+966 55 987 65")?.name).toBe("Mohammed Alqahtani");
    expect(contactForNumber(contacts, "0559")).toBeNull();
  });
});
