"use client";

import { Command } from "cmdk";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { People, SearchNormal1, TickCircle } from "@/components/icons";
import { cn } from "@/lib/utils";
import { assignTeams, currentUserId, teammates } from "../../data/mock-data";
import type { Assignee } from "../../lib/types";
import { TeamAvatar } from "../contact-sidebar/team-avatar";
import { Presence } from "./presence";

const item =
  "flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 outline-none data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50 data-[selected=true]:bg-surface-muted";
const group =
  "border-t border-line pt-1 first:border-t-0 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-micro [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-muted";

/** Searchable teams and teammates (Figma T1, 656:68266). Someone offline can't be picked. */
export function AssigneePicker({
  value,
  includeMe,
  onPick,
  onUnassign,
}: {
  value: Assignee | null;
  includeMe?: boolean;
  onPick: (to: Assignee) => void;
  onUnassign?: () => void;
}) {
  const t = useTranslations("Chat.assign");
  const me = teammates.find((m) => m.id === currentUserId);
  const isPicked = (kind: Assignee["kind"], id: string) => value?.kind === kind && value.id === id;
  return (
    <Command label={t("title")} className="flex min-h-0 flex-col">
      <div className="relative p-2">
        <SearchNormal1 className="pointer-events-none absolute start-5 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
        <Command.Input
          autoFocus
          placeholder={t("search")}
          className="h-10 w-full rounded-xl border border-line bg-surface ps-9 pe-3 text-sm outline-none placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </div>
      <Command.List className="max-h-[min(420px,50dvh)] overflow-y-auto px-2 pb-2">
        <Command.Empty className="px-2.5 py-6 text-center text-mini text-text-muted">
          {t("empty")}
        </Command.Empty>
        {includeMe && me && (
          <Command.Item
            value={`me ${me.name} ${t("me")}`}
            className={cn(item, "mb-1")}
            onSelect={() => onPick({ kind: "person", id: me.id })}
          >
            <TeamAvatar member={me} size="md" />
            <Lines title={t("me")} line={<Presence member={me} />} />
            {isPicked("person", me.id) && <Picked />}
          </Command.Item>
        )}
        <Command.Group heading={t("teams")} className={group}>
          {assignTeams.map((team) => (
            <Command.Item
              key={team.id}
              value={`team ${team.name}`}
              className={item}
              onSelect={() => onPick({ kind: "team", id: team.id })}
            >
              <span className="flex size-7 items-center justify-center rounded-lg bg-surface-muted text-text-muted">
                <People className="size-4" />
              </span>
              <Lines
                title={<bdi>{team.name}</bdi>}
                line={
                  <span className="text-micro text-text-muted">
                    {t("waiting", { count: team.waiting })}
                  </span>
                }
              />
              {isPicked("team", team.id) && <Picked />}
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading={t("people")} className={group}>
          {teammates
            .filter((m) => m.id !== currentUserId)
            .map((m) => (
              <Command.Item
                key={m.id}
                value={`person ${m.name} ${m.team}`}
                disabled={m.status === "offline"}
                className={item}
                onSelect={() => onPick({ kind: "person", id: m.id })}
              >
                <TeamAvatar member={m} size="md" />
                <Lines title={<bdi>{m.name}</bdi>} line={<Presence member={m} />} />
                {isPicked("person", m.id) && <Picked />}
              </Command.Item>
            ))}
        </Command.Group>
      </Command.List>
      {onUnassign && (
        <div className="border-t border-line p-2">
          <button
            type="button"
            onClick={onUnassign}
            className="w-full rounded-xl px-2.5 py-2 text-start text-mini font-medium text-negative outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {t("unassign")}
          </button>
        </div>
      )}
    </Command>
  );
}

function Lines({ title, line }: { title: ReactNode; line: ReactNode }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-px">
      <span className="truncate text-mini font-medium text-text-strong">{title}</span>
      {line}
    </span>
  );
}

function Picked() {
  const t = useTranslations("Chat.assign");
  return (
    <span className="text-accent-text">
      <TickCircle className="size-4" />
      <span className="sr-only">{t("current")}</span>
    </span>
  );
}
