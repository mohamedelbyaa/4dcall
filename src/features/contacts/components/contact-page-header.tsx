"use client";

import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { useContact } from "../hooks/use-contact";
import { useListHref } from "../hooks/use-list-href";
import type { ContactProfileData } from "../services/get-contacts";

/** App header of the profile. Its way back opens the list as the user left it. No data = loading. */
export function ContactPageHeader({ data }: { data?: ContactProfileData }) {
  const t = useTranslations("Contacts");
  const contact = useContact(data);
  const href = useListHref();
  return (
    <AppHeader
      parent={{ label: t("title"), href }}
      section={data?.access.view ? contact?.name : undefined}
    />
  );
}
