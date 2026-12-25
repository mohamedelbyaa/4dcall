import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import { contacts } from "../data/mock-data";
import { contactSchema, formValues } from "./contact-form";
import { decodeCsv, parseCsv, toCsv, unguard } from "@/lib/csv";
import { allFields, contactsCsv } from "./export";
import { matchColumns, mergeInput, parseFile, reviewRows, stageLookup } from "./import";

const stageNames = stageLookup(en.Contacts.stages);
const review = (csv: string) => {
  const [header, ...rows] = parseCsv(csv);
  return reviewRows(rows, matchColumns(header), contacts, stageNames);
};

describe("csv", () => {
  it("reads quotes, line breaks in a cell, a BOM, and the ; and tab that Excel uses", () => {
    expect(parseCsv('\uFEFFa,b\r\n"x, ""y""\nz",2\r\n\r\n')).toEqual([
      ["a", "b"],
      ['x, "y"\nz', "2"],
    ]);
    expect(parseCsv("a;b\n1;2")[1]).toEqual(["1", "2"]);
    expect(parseCsv("a\tb\n1\t2")[1]).toEqual(["1", "2"]);
  });

  it("reads Arabic saved as windows-1256", () => {
    // "سارة" in windows-1256
    expect(decodeCsv(new Uint8Array([0xd3, 0xc7, 0xd1, 0xc9]).buffer)).toBe("سارة");
  });

  it("disarms formulas but keeps phone numbers as they are", () => {
    const csv = toCsv([["=HYPERLINK(1)", "@cmd", "+966552041187", "+1+cmd"]]);
    expect(csv).toContain("'=HYPERLINK(1),'@cmd,+966552041187,'+1+cmd");
    expect(parseCsv(csv)[0].map(unguard)).toEqual([
      "=HYPERLINK(1)",
      "@cmd",
      "+966552041187",
      "+1+cmd",
    ]);
  });
});

describe("import review", () => {
  it("matches Arabic and English column names", () => {
    expect(matchColumns(["رقم الجوال", "الاسم", "الشركة", "ملاحظة"])).toEqual({
      phone: 0,
      name: 1,
      company: 2,
    });
    expect(matchColumns(["WhatsApp", "Full name", "Phone number"])).toEqual({ phone: 2, name: 1 });
  });

  it("sorts rows into new, existing and errors", () => {
    const r = review(
      "Name,Phone,Email,Stage\nSara,0551112223,bad-mail,Sales lead\nNoura,0552041187,,\nX,055,,\nY,+966551112223,,\nZ,,z@z.example,\nW,abc,,",
    );
    expect(r).toMatchObject({ newCount: 1, existingCount: 1, converted: 2 });
    expect(r.ready[0].input).toMatchObject({
      phone: "+966551112223",
      email: "",
      stage: "salesLead",
    });
    expect(r.ready[1].existing?.name).toBe("Noura Alqahtani");
    expect(r.errors.map((e) => [e.line, e.problem, e.sameAs])).toEqual([
      [4, "tooShort", undefined],
      [5, "repeated", 2],
      [6, "phoneMissing", undefined],
      [7, "invalid", undefined],
    ]);
  });

  it("never empties a field of an existing contact", () => {
    const { input, existing } = review("Phone,Tags\n0552041187,New tag").ready[0];
    expect(mergeInput(existing!, input)).toMatchObject({
      name: "Noura Alqahtani",
      email: existing!.email,
      stage: "activeCustomer",
      tags: ["Priority", "Returning", "New tag"],
    });
  });

  it("refuses a file with no rows", () => {
    expect(parseFile("a.csv", 1, "Name,Phone\n")).toEqual({ ok: false, problem: "empty" });
  });

  it("imports its own export back", () => {
    const { fields, stages, channels } = en.Contacts;
    const r = review(contactsCsv(contacts, allFields, { fields, stages, channels }));
    const withPhone = contacts.filter((c) => c.phone);
    expect(r).toMatchObject({ newCount: 0, existingCount: withPhone.length });
    expect(r.ready[0].input).toEqual(contactSchema(false).parse(formValues(withPhone[0])));
  });
});

describe("contactSchema", () => {
  const values = { ...formValues(null), name: "Sara" };
  const problems = (v: object, reachable = false) =>
    contactSchema(reachable)
      .safeParse({ ...values, ...v })
      .error?.issues.map((i) => i.message);

  it("needs a name and one way to reach the customer", () => {
    expect(problems({ name: " ", phone: "0551112223" })).toEqual(["nameRequired"]);
    expect(problems({})).toEqual(["phoneOrEmail"]);
    expect(problems({}, true)).toBeUndefined();
    expect(problems({ email: "a@b.example" })).toBeUndefined();
    expect(problems({ email: "a@", phone: "055" })).toEqual(["tooShort", "emailInvalid"]);
  });

  it("saves the phone as E.164 and splits tags on both commas", () => {
    const out = contactSchema(false).parse({
      ...values,
      phone: "055 111 2223",
      tags: "VIP، A, VIP",
    });
    expect(out).toMatchObject({ phone: "+966551112223", tags: ["VIP", "A"] });
  });
});
