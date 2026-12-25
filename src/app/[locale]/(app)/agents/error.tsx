"use client";

import { useTranslations } from "next-intl";
import { LoadError } from "@/components/shared/load-error";

export default function AgentsError({ retry }: { retry: () => void }) {
  const t = useTranslations("Agents");
  const common = useTranslations("Common");
  return (
    <LoadError
      title={t("loadError")}
      body={common("loadErrorBody")}
      retryLabel={common("retry")}
      onRetry={retry}
    />
  );
}
