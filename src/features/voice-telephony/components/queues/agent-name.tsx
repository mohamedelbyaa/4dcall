import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { initialsOf } from "@/lib/initials";
import type { QueueAgent } from "../../lib/queues";

/** Avatar, name and skills. */
export function AgentName({ agent }: { agent: QueueAgent }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <InitialsAvatar size="sm" initials={initialsOf(agent.name)} />
      <span className="flex min-w-0 flex-col">
        <bdi className="truncate text-body-sm font-medium text-text-strong">{agent.name}</bdi>
        <bdi className="truncate text-mini text-text-muted">{agent.skills.join(", ")}</bdi>
      </span>
    </span>
  );
}
