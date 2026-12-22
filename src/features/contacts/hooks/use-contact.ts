"use client";

import { useContactsStore, withEdits } from "../lib/contacts-store";
import type { ContactRecord } from "../lib/types";
import type { ContactProfileData } from "../services/get-contacts";

/** The profile's contact with this session's edits; null when it doesn't exist or was deleted. */
export function useContact(data?: ContactProfileData): ContactRecord | null {
  const edits = useContactsStore();
  return (
    withEdits(data?.contact ? [data.contact] : [], edits).find((c) => c.id === data?.id) ?? null
  );
}
