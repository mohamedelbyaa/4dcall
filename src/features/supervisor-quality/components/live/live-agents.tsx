"use client";

import { useTranslations } from "next-intl";
import { EmptyLine } from "@/components/shared/empty-state";
import { PersonName } from "@/features/organization";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { isWorking } from "../../lib/agents";
import type { LiveAgent } from "../../lib/live";
import type { AgentStatus } from "../../lib/types";
import { AgentStatusBadge } from "../agent-status";

const order: AgentStatus[] = ["onCall", "busy", "available", "break", "away", "offline"];

/** Agents and what they are doing, calls first. `max` keeps the card short. */
export function LiveAgents({ agents, max = 7 }: { agents: LiveAgent[]; max?: number }) {
  const t = useTranslations("Live.agents");
  if (agents.length === 0) return <EmptyLine>{t("empty")}</EmptyLine>;
  const shown = [...agents]
    .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status) || b.seconds - a.seconds)
    .slice(0, max);
  return (
    <ul className="flex flex-col gap-1">
      {shown.map((a) => (
        <li key={a.id}>
          <Link
            href={`/agents/${a.id}`}
            className="flex items-center justify-between gap-3 rounded-xl py-1 outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <PersonName name={a.person.name} />
            <AgentStatusBadge
              status={a.status}
              time={isWorking(a.status) ? formatDuration(a.seconds) : undefined}
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
