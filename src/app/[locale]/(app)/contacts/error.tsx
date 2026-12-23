"use client";

import { useTranslations } from "next-intl";
import { LoadError } from "@/components/shared/load-error";

export default function ContactsError({ retry }: { retry: () => void }) {
  const t = useTranslations("Contacts.error");
  return <LoadError title={t("title")} body={t("body")} retryLabel={t("retry")} onRetry={retry} />;
}
