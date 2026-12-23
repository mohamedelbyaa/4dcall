import { z } from "zod";
import { parsePhone } from "@/lib/phone";
import { stages, type ContactInput, type ContactRecord } from "./types";

export interface ContactFormValues {
  name: string;
  phone: string;
  email: string;
  company: string;
  role: string;
  address: string;
  stage: ContactRecord["stage"];
  /** Comma separated. */
  tags: string;
}

/**
 * Messages are keys under "Contacts.form.errors". A contact needs one way to reach them:
 * `reachable` = they already have a linked account, so phone and email may both be empty.
 */
export const contactSchema = (reachable: boolean) =>
  z
    .object({
      name: z.string().trim().min(1, "nameRequired").max(120, "tooLong"),
      phone: z
        .string()
        .trim()
        .transform((value, ctx) => {
          if (!value) return null;
          const parsed = parsePhone(value);
          if ("e164" in parsed) return parsed.e164;
          ctx.addIssue({ code: "custom", message: parsed.problem });
          return z.NEVER;
        }),
      email: z.union([z.literal(""), z.email("emailInvalid")], { error: "emailInvalid" }),
      company: z.string().trim().max(120, "tooLong"),
      role: z.string().trim().max(120, "tooLong"),
      address: z.string().trim().max(240, "tooLong"),
      stage: z.enum(stages),
      tags: z.string().transform(splitTags),
    })
    .refine((v) => reachable || v.phone || v.email, {
      path: ["phone"],
      message: "phoneOrEmail",
    }) satisfies z.ZodType<ContactInput, ContactFormValues>;

/** "VIP, Returning" → ["VIP", "Returning"]. The Arabic comma works too. */
export function splitTags(text: string): string[] {
  return [...new Set(text.split(/[,،;]/).map((t) => t.trim()))].filter(Boolean);
}

export function formValues(contact: ContactRecord | null): ContactFormValues {
  return {
    name: contact?.name ?? "",
    phone: contact?.phone ?? "",
    email: contact?.email ?? "",
    company: contact?.company ?? "",
    role: contact?.role ?? "",
    address: contact?.address ?? "",
    stage: contact?.stage ?? "new",
    tags: contact?.tags.join(", ") ?? "",
  };
}
