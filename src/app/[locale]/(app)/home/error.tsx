"use client";

import { useTranslations } from "next-intl";
import { Warning2 } from "@/components/icons";
import { Button } from "@/components/ui/button";

// Load failed: say what failed and offer a retry (12_states_guide).
export default function HomeError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("Home.error");
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div role="alert" className="flex max-w-sm flex-col items-center gap-3 text-center">
        <span className="rounded-full bg-negative-bg p-3 text-negative">
          <Warning2 className="size-6" />
        </span>
        <h1 className="text-h8 font-semibold">{t("title")}</h1>
        <p className="text-sm text-text-muted">{t("body")}</p>
        <Button onClick={reset} className="mt-2 rounded-lg">
          {t("retry")}
        </Button>
      </div>
    </main>
  );
}
