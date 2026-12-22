"use client";

import { useTranslations } from "next-intl";
import { useDirection } from "@/components/ui/direction";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User } from "@/components/icons";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { formatNumber } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { cn } from "@/lib/utils";
import { NOBODY } from "../lib/tickets";
import type { TicketAgent } from "../lib/types";

const SHOWN = 4;
const round =
  "relative flex size-10 items-center justify-center rounded-full border-2 border-surface outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring/50";

/** People as overlapping avatars: press one to see only their tickets, again to see all. */
export function AssigneeFilter({
  agents,
  value,
  onChange,
}: {
  agents: TicketAgent[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const t = useTranslations("Tickets");
  const dir = useDirection();
  const shown = agents.slice(0, SHOWN);
  const rest = agents.slice(SHOWN);
  const restPicked = rest.some((a) => a.id === value);

  return (
    <div role="group" aria-label={t("fields.assignee")} className="flex items-center ps-4">
      <button
        type="button"
        aria-pressed={value === NOBODY}
        aria-label={t("unassigned")}
        title={t("unassigned")}
        onClick={() => onChange(value === NOBODY ? null : NOBODY)}
        className={cn(
          round,
          "bg-field text-text-muted dark:bg-surface-muted",
          value === NOBODY && "z-10 border-ring",
        )}
      >
        <User className="size-4" />
      </button>
      {shown.map((a) => (
        <button
          key={a.id}
          type="button"
          aria-pressed={a.id === value}
          aria-label={a.name}
          title={a.name}
          onClick={() => onChange(a.id === value ? null : a.id)}
          className={cn(round, "-ms-3", a.id === value && "z-10 border-ring")}
        >
          <InitialsAvatar
            initials={initialsOf(a.name)}
            className="bg-field dark:bg-surface-muted"
          />
        </button>
      ))}
      {rest.length > 0 && (
        <DropdownMenu dir={dir}>
          <DropdownMenuTrigger
            aria-label={t("board.morePeople")}
            className={cn(
              round,
              "-ms-3 bg-field text-xs font-semibold text-text-muted dark:bg-surface-muted",
              restPicked && "z-10 border-ring",
            )}
          >
            +{formatNumber(rest.length)}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup
              value={value ?? ""}
              onValueChange={(id) => onChange(id === value ? null : id)}
            >
              {rest.map((a) => (
                <DropdownMenuRadioItem key={a.id} value={a.id}>
                  <bdi>{a.name}</bdi>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
