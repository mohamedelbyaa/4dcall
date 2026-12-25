"use client";

import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { useStoredPeople } from "@/features/organization";
import { useAgentsHref } from "../../hooks/use-agents";
import type { AgentData } from "../../lib/types";

/** App header of one agent. "Agents" opens the list as the user left it. No data = loading. */
export function AgentPageHeader({ data }: { data?: AgentData }) {
  const nav = useTranslations("Nav");
  const href = useAgentsHref();
  const people = useStoredPeople(data && data.access !== "none" ? data.people : []);
  const name = data && people.find((p) => p.id === data.id)?.name;
  return <AppHeader parent={{ label: nav("agents"), href }} section={name} />;
}
