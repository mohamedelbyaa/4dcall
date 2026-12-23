"use client";

import { useTranslations } from "next-intl";
import { LoadError } from "@/components/shared/load-error";

export default function ChannelsError({ retry }: { retry: () => void }) {
  const t = useTranslations("Channels.error");
  return <LoadError title={t("title")} body={t("body")} retryLabel={t("retry")} onRetry={retry} />;
}
