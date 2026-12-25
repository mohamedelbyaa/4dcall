import { z } from "zod";
import { formatPhone, parsePhone } from "@/lib/phone";
import { splitTags } from "./contact-form";
import { parseCsv, unguard } from "@/lib/csv";
import { stages, type ContactInput, type ContactRecord, type Stage } from "./types";

export const MAX_BYTES = 10 * 1024 * 1024;
export const MAX_ROWS = 50_000;

export const importFields = [
  "name",
  "phone",
  "email",
  "company",
  "role",
  "address",
  "stage",
  "tags",
] as const;
export type ImportField = (typeof importFields)[number];

/** Column index in the file for each field. Missing = not imported. */
export type Mapping = Partial<Record<ImportField, number>>;

export interface ParsedFile {
  name: string;
  size: number;
  header: string[];
  rows: string[][];
}

export type FileProblem = "notCsv" | "empty" | "tooLarge" | "unreadable";

export function parseFile(
  name: string,
  size: number,
  text: string,
): { ok: true; file: ParsedFile } | { ok: false; problem: FileProblem } {
  const [header, ...rows] = parseCsv(text);
  if (!header || rows.length === 0) return { ok: false, problem: "empty" };
  if (rows.length > MAX_ROWS) return { ok: false, problem: "tooLarge" };
  return { ok: true, file: { name, size, header, rows } };
}

/** Column names we recognise, in both languages. Compared without spaces and punctuation. */
const aliases: Record<ImportField, string[]> = {
  name: [
    "name",
    "fullname",
    "contact",
    "contactname",
    "customer",
    "customername",
    "الاسم",
    "اسم",
    "اسمالعميل",
    "الاسمالكامل",
  ],
  phone: [
    "phone",
    "phonenumber",
    "mobile",
    "mobilenumber",
    "tel",
    "telephone",
    "number",
    "whatsapp",
    "الهاتف",
    "رقمالهاتف",
    "الجوال",
    "رقمالجوال",
    "الموبايل",
    "جوال",
    "الرقم",
  ],
  email: ["email", "mail", "emailaddress", "البريد", "البريدالالكتروني", "الايميل", "ايميل"],
  company: [
    "company",
    "companyname",
    "organization",
    "organisation",
    "الشركه",
    "اسمالشركه",
    "المنشاه",
  ],
  role: ["role", "jobtitle", "title", "position", "job", "المنصب", "الوظيفه", "المسمىالوظيفي"],
  address: ["address", "city", "location", "العنوان", "المدينه"],
  stage: ["stage", "status", "lifecycle", "المرحله", "الحاله"],
  tags: ["tags", "tag", "labels", "الوسوم", "وسوم", "التصنيف"],
};

const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}]/gu, "");

export function matchColumns(header: string[]): Mapping {
  const names = header.map(plain);
  const mapping: Mapping = {};
  for (const field of importFields) {
    // The order of the aliases is the preference: "phone" wins over "whatsapp".
    const index = aliases[field].map((a) => names.indexOf(a)).find((i) => i >= 0);
    if (index !== undefined) mapping[field] = index;
  }
  return mapping;
}

export type RowProblem = "phoneMissing" | "tooShort" | "invalid" | "repeated";

export interface RowError {
  /** Line in the file; the column names are line 1. */
  line: number;
  name: string;
  phone: string;
  problem: RowProblem;
  /** For "repeated": the line that already has this phone. */
  sameAs?: number;
}

export interface ReadyRow {
  input: ContactInput;
  existing: ContactRecord | null;
}

export interface Review {
  ready: ReadyRow[];
  errors: RowError[];
  newCount: number;
  existingCount: number;
  /** Phones rewritten to the international format. */
  converted: number;
}

/**
 * Checks every row against the file and the contacts we have. The phone is the identity
 * (MOD-02), so a row without a valid one is not imported.
 */
export function reviewRows(
  rows: string[][],
  mapping: Mapping,
  contacts: ContactRecord[],
  stageNames: Record<string, Stage>,
): Review {
  const byPhone = new Map(contacts.flatMap((c) => (c.phone ? [[c.phone, c] as const] : [])));
  const lineOf = new Map<string, number>();
  const review: Review = { ready: [], errors: [], newCount: 0, existingCount: 0, converted: 0 };

  rows.forEach((row, i) => {
    const line = i + 2;
    const get = (field: ImportField) => {
      const column = mapping[field];
      return column === undefined ? "" : unguard(row[column] ?? "");
    };
    const name = get("name");
    const raw = get("phone");
    const fail = (problem: RowProblem, sameAs?: number) =>
      review.errors.push({ line, name, phone: raw, problem, sameAs });

    if (!raw) return fail("phoneMissing");
    const parsed = parsePhone(raw);
    if (!("e164" in parsed)) return fail(parsed.problem);
    const phone = parsed.e164;
    const seen = lineOf.get(phone);
    if (seen !== undefined) return fail("repeated", seen);
    lineOf.set(phone, line);

    if (raw !== phone) review.converted++;
    const existing = byPhone.get(phone) ?? null;
    if (existing) review.existingCount++;
    else review.newCount++;
    const email = get("email");
    review.ready.push({
      existing,
      input: {
        name: name || formatPhone(phone),
        phone,
        // A bad email doesn't cost the whole row.
        email: z.email().safeParse(email).success ? email : "",
        company: get("company"),
        role: get("role"),
        address: get("address"),
        stage: stageNames[plain(get("stage"))] ?? "new",
        tags: splitTags(get("tags")),
      },
    });
  });
  return review;
}

/** Stage names as people write them in a file → our stage. `labels` = the names on screen. */
export function stageLookup(labels: Record<Stage, string>): Record<string, Stage> {
  return Object.fromEntries(
    stages.flatMap((s) => [
      [plain(s), s],
      [plain(labels[s]), s],
    ]),
  );
}

/** An imported row over the contact we have: a cell that is empty in the file changes nothing. */
export function mergeInput(old: ContactRecord, input: ContactInput): ContactInput {
  const hasName = input.phone === null || input.name !== formatPhone(input.phone);
  return {
    name: hasName ? input.name : old.name,
    phone: input.phone,
    email: input.email || old.email,
    company: input.company || old.company,
    role: input.role || old.role,
    address: input.address || old.address,
    stage: input.stage === "new" ? old.stage : input.stage,
    tags: [...new Set([...old.tags, ...input.tags])],
  };
}
