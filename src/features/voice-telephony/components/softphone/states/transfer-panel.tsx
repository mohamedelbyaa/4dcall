"use client";

import { useTranslations } from "next-intl";
import { SearchNormal1 } from "@/components/icons";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { transferTargets } from "../../../data/mock-data";
import { formatDuration, secondsSince, timestamp } from "../../../lib/format";
import { useDispatch } from "../../../lib/store";
import type { TransferMode, TransferTarget, View } from "../../../lib/types";
import { ActionButton, ActionRow } from "../action-button";
import { RowAvatar } from "../caller-avatar";
import { CardShell, CardTitleRow } from "../card-shell";

type ActiveView = Extract<View, { kind: "active" }>;

/** Figma "State=Transfer" (663:3350). The customer is on hold while the agent picks someone. */
export function TransferPanel({ view, now }: { view: ActiveView; now: number }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const { mode, targetId, query } = view.transfer;
  const q = query.trim().toLowerCase();
  const targets = transferTargets.filter((x) => !q || x.name.toLowerCase().includes(q));
  const target = transferTargets.find((x) => x.id === targetId) ?? null;
  const held = view.holdSince !== null ? secondsSince(view.holdSince, now) : 0;

  return (
    <CardShell label={t("transfer.title")}>
      <CardTitleRow
        title={t("transfer.title")}
        closeLabel={t("close")}
        end={
          <span className="rounded-full bg-call-hold/15 px-2.5 py-1 text-micro font-medium text-text-strong">
            {t("transfer.customerOnHold", { time: formatDuration(held) })}
          </span>
        }
      />
      <label className="relative w-full">
        <span className="sr-only">{t("transfer.search")}</span>
        <SearchNormal1 className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => dispatch({ type: "setTransferQuery", query: e.target.value })}
          placeholder={t("transfer.search")}
          className="h-10 w-full rounded-[10px] bg-page ps-8 pe-3 text-body-xxs text-text-strong outline-none placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </label>
      <ul role="listbox" aria-label={t("transfer.title")} className="flex w-full flex-col gap-1">
        {targets.map((x) => (
          <TargetRow
            key={x.id}
            target={x}
            selected={x.id === targetId}
            onSelect={() => dispatch({ type: "selectTransferTarget", targetId: x.id })}
          />
        ))}
        {targets.length === 0 && (
          <li className="py-3 text-center text-xs text-text-muted">{t("transfer.empty")}</li>
        )}
      </ul>
      <Tabs
        value={mode}
        onValueChange={(m) => dispatch({ type: "setTransferMode", mode: m as TransferMode })}
        className="w-full"
      >
        <TabsList className="h-10 w-full rounded-[10px] bg-page p-1">
          <TabsTrigger
            value="warm"
            className="rounded-lg text-xs data-[state=active]:bg-surface-muted"
          >
            {t("transfer.warm")}
          </TabsTrigger>
          <TabsTrigger
            value="cold"
            className="rounded-lg text-xs data-[state=active]:bg-surface-muted"
          >
            {t("transfer.cold")}
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <ActionRow>
        <ActionButton tone="quiet" onClick={() => dispatch({ type: "cancelTransfer" })}>
          {t("cancel")}
        </ActionButton>
        <ActionButton
          tone="brand"
          disabled={!target || !target.available}
          onClick={() => target && dispatch({ type: "startTransfer", target, now: timestamp() })}
        >
          {target
            ? mode === "warm"
              ? t("transfer.callTarget", { name: target.name.split(" ")[0] })
              : t("transfer.transferTo", { name: target.name.split(" ")[0] })
            : t("transfer.pick")}
        </ActionButton>
      </ActionRow>
    </CardShell>
  );
}

function TargetRow({
  target,
  selected,
  onSelect,
}: {
  target: TransferTarget;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations("Softphone");
  const detail = target.available
    ? target.kind === "team"
      ? t("transfer.teamAvailable", { count: target.count ?? 0 })
      : t("transfer.agentAvailable", { count: target.count ?? 0 })
    : t("transfer.busy");
  return (
    <li role="option" aria-selected={selected} aria-disabled={!target.available}>
      <button
        type="button"
        onClick={onSelect}
        disabled={!target.available}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-[10px] p-2.5 text-start transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          selected ? "bg-link/15" : "hover:bg-page",
          !target.available && "cursor-not-allowed",
        )}
      >
        <RowAvatar initials={target.initials} className="bg-line" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-body-xxs font-medium text-text-strong">{target.name}</span>
          <span className="flex items-center gap-1.5 text-micro text-text-muted">
            <span
              className={cn(
                "size-1.5 rounded-full",
                target.available ? "bg-status-available" : "bg-call-end",
              )}
            />
            {detail}
          </span>
        </span>
      </button>
    </li>
  );
}
