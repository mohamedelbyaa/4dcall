"use client";

import { useTranslations } from "next-intl";
import type { AuditEntry, AuditValue } from "../lib/types";

/** The words of an audit entry. Codes are translated; names and values stay as they are. */
export function useAuditText() {
  const t = useTranslations("Organization.audit");
  const value = (v: AuditValue | undefined): string => {
    if (v === null || v === undefined) return "—";
    return typeof v === "string" ? v : t(`words.${v.word}`);
  };
  return {
    value,
    title: (e: AuditEntry) => t(`actions.${e.action}`),
    /** "Huda Alshammari · Agent → Supervisor": the target and the first change, or a note. */
    detail: (e: AuditEntry) => {
      const [first] = e.changes;
      if (first?.from != null)
        return t("changed", { target: e.target, from: value(first.from), to: value(first.to) });
      return e.note ? t("noted", { target: e.target, note: value(e.note) }) : e.target;
    },
  };
}
