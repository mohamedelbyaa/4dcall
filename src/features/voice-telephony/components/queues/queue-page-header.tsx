"use client";

import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { useQueueListHref } from "../../hooks/use-queue-list";
import type { QueueDetailData } from "../../lib/queues";
import { useVoiceStore } from "../../lib/voice-store";

/** App header of one queue. "Queues" opens the list as the user left it. No data = loading. */
export function QueuePageHeader({ data }: { data?: QueueDetailData }) {
  const t = useTranslations("Queues");
  const href = useQueueListHref();
  const saved = useVoiceStore((s) => (data ? s.queues[data.id] : undefined));
  const name = data && data.access !== "none" ? (saved ?? data.queue)?.name : undefined;
  return <AppHeader parent={{ label: t("crumb"), href }} section={name} />;
}
