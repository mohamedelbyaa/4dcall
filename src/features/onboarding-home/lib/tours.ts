import type { Role } from "@/features/organization";

export interface TourStep {
  key: string;
  /** The page it is on. */
  href: string;
  /** `data-tour` of the part it points at. */
  target: string;
}

const steps = (href: string, keys: string[]): TourStep[] =>
  keys.map((key) => ({ key, href, target: key }));

/** Coach-mark tours (Figma MOD-12 Flow 2 "tour", MOD-07 "Tour · Supervisor"). */
export const tours = {
  admin: [
    { key: "setup", href: "/home", target: "setup" },
    { key: "channel", href: "/channels", target: "add-channel" },
    { key: "number", href: "/channels/numbers", target: "add-number" },
    { key: "queues", href: "/organization/queues", target: "add-queue" },
    { key: "users", href: "/organization/users", target: "invite-user" },
    { key: "hours", href: "/settings/hours", target: "hours" },
    { key: "analytics", href: "/analytics", target: "report-numbers" },
  ],
  supervisor: [
    { key: "queues", href: "/live", target: "live-queues" },
    { key: "calls", href: "/live/calls", target: "live-calls" },
    { key: "agents", href: "/agents/live", target: "live-agents" },
  ],
  agentHome: steps("/home", ["status", "conversations", "phone"]),
  agentChat: steps("/chat", ["list", "thread", "call", "reply", "note", "assign", "ticket"]),
} satisfies Record<string, TourStep[]>;
export type TourId = keyof typeof tours;

const byRole: Record<Role, TourId[]> = {
  owner: ["admin"],
  admin: ["admin"],
  supervisor: ["supervisor"],
  agent: ["agentHome", "agentChat"],
};
export const toursFor = (role: Role): TourId[] => byRole[role];

/**
 * The address of a step. In development an admin can look at another role's tour (/help?as=agent);
 * its pages then need the same ?as.
 */
export function stepPage(id: TourId, step: number, role: Role): string {
  const { href } = tours[id][step];
  if (toursFor(role).includes(id)) return href;
  const owner = (Object.keys(byRole) as Role[]).find((r) => byRole[r].includes(id));
  return `${href}?as=${owner}`;
}

/** The tour that opens by itself on this page: the role's next one that was not seen yet. */
export function dueTour(role: Role, seen: TourId[], pathname: string): TourId | undefined {
  return toursFor(role).find((id) => !seen.includes(id) && tours[id][0].href === pathname);
}
