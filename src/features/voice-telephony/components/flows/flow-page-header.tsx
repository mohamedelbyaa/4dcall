"use client";

import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { useFlowListHref } from "../../hooks/use-flow-list";
import type { FlowsData } from "../../lib/flows";
import { useVoiceStore } from "../../lib/voice-store";

/** App header of one call flow. "Call flows" opens the list as the user left it. No data = loading. */
export function FlowPageHeader({ id, data }: { id?: string; data?: FlowsData }) {
  const t = useTranslations("Flows");
  const href = useFlowListHref();
  const saved = useVoiceStore((s) => (id ? s.flows[id] : undefined));
  const server = data && data.access !== "none" ? data.flows.find((f) => f.id === id) : undefined;
  return <AppHeader parent={{ label: t("crumb"), href }} section={(saved ?? server)?.name} />;
}
