"use client";

import { useTranslations } from "next-intl";
import { LoadError } from "@/components/shared/load-error";

// Load failed: say what failed and offer a retry (12_states_guide).
export default function HomeError({ retry }: { retry: () => void }) {
  const t = useTranslations("Home.error");
  return <LoadError title={t("title")} body={t("body")} retryLabel={t("retry")} onRetry={retry} />;
}
