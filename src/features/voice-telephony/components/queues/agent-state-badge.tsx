import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { AgentState } from "../../lib/queues";

const variant = {
  available: "positive",
  onCall: "outline",
  busy: "warning",
  break: "warning",
  away: "warning",
  offline: "neutral",
} as const satisfies Record<AgentState, string>;

export function AgentStateBadge({ state }: { state: AgentState }) {
  const t = useTranslations("Queues.states");
  return <Badge variant={variant[state]}>{t(state)}</Badge>;
}
