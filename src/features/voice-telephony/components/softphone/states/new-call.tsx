"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowDown2,
  Call,
  CallIncoming,
  CallOutgoing,
  CallRemove,
  SearchNormal1,
  type AppIcon,
} from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { callerLines, contacts, outboundCall, recentCalls } from "../../../data/mock-data";
import { formatDuration, timestamp } from "../../../lib/format";
import { contactForNumber, partyLabel, searchContacts, toE164 } from "../../../lib/party";
import { useDispatch, useSoftphone } from "../../../lib/store";
import type { NewCallTab, Party, RecentCall, View } from "../../../lib/types";
import { ActionButton } from "../action-button";
import { RowAvatar } from "../caller-avatar";
import { CardShell, CardTitleRow } from "../card-shell";
import { KeypadGrid } from "../keypad-grid";
import { RoundIconButton } from "../round-icon-button";

type NewCallView = Extract<View, { kind: "newCall" }>;

/** Figma "New call · Recent / Contacts / Keypad" (2382:8520–8522). Opens from the call button. */
export function NewCallCard({ view }: { view: NewCallView }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const status = useSoftphone((s) => s.status);
  const [picked, setPicked] = useState<Party | null>(null);
  const line = callerLines.find((l) => l.id === view.lineId) ?? callerLines[0];

  const typedNumber = toE164(view.query);
  const contactsFound = searchContacts(contacts, view.query);
  const keypadMatch = view.tab === "keypad" ? contactForNumber(contacts, view.query) : null;

  // What "Call" dials: the picked row, else the first row of the tab, else the typed number.
  const firstRow: Party | null =
    view.tab === "recent"
      ? (recentCalls[0]?.party ?? null)
      : view.tab === "contacts"
        ? (contactsFound[0] ?? null)
        : null;
  const typedParty: Party | null = typedNumber
    ? ((keypadMatch?.phone === typedNumber ? keypadMatch : null) ?? {
        id: `n-${typedNumber}`,
        initials: "?",
        phone: typedNumber,
      })
    : null;
  const target = view.tab === "keypad" ? typedParty : (picked ?? firstRow ?? typedParty);
  const offline = status === "offline";

  function dial(party: Party) {
    dispatch({ type: "dial", call: outboundCall(party, line.id), now: timestamp() });
  }

  return (
    <CardShell label={t("newCall.title")}>
      <CardTitleRow
        title={t("newCall.title")}
        closeLabel={t("close")}
        onClose={() => dispatch({ type: "close" })}
      />
      <form
        className="flex w-full flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (target && !offline) dial(target);
        }}
      >
        <label className="relative w-full">
          <span className="sr-only">{t("newCall.search")}</span>
          <SearchNormal1 className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            autoFocus
            inputMode={view.tab === "keypad" ? "tel" : "text"}
            value={view.query}
            onChange={(e) => {
              setPicked(null);
              dispatch({ type: "setQuery", query: e.target.value });
            }}
            placeholder={t("newCall.search")}
            className={cn(
              "h-10 w-full rounded-[10px] bg-page ps-8 pe-3 text-body-xxs text-text-strong outline-none placeholder:text-text-muted focus-visible:ring-1 focus-visible:ring-ring/40",
              view.tab === "keypad" && view.query && "font-heading text-h8",
            )}
          />
        </label>

        <Tabs
          value={view.tab}
          onValueChange={(tab) => {
            setPicked(null);
            dispatch({ type: "setTab", tab: tab as NewCallTab });
          }}
          className="w-full"
        >
          <TabsList className="h-10 w-full rounded-[10px] bg-page p-1">
            {(["recent", "contacts", "keypad"] as const).map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="rounded-lg text-xs data-[state=active]:bg-surface-muted"
              >
                {t(`newCall.tabs.${tab}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {view.tab === "recent" && (
          <ul className="flex w-full flex-col gap-0.5" aria-label={t("newCall.tabs.recent")}>
            {recentCalls.map((r) => (
              <RecentRow
                key={r.id}
                call={r}
                selected={(picked ?? firstRow)?.id === r.party.id}
                onPick={() => setPicked(r.party)}
                onDial={() => dial(r.party)}
                disabled={offline}
              />
            ))}
          </ul>
        )}

        {view.tab === "contacts" && (
          <ul className="flex w-full flex-col gap-0.5" aria-label={t("newCall.tabs.contacts")}>
            {contactsFound.map((c) => (
              <PartyRow
                key={c.id}
                party={c}
                detail={
                  <>
                    {c.label && `${c.label} · `}
                    <bdi>{formatPhone(c.phone)}</bdi>
                  </>
                }
                selected={(picked ?? firstRow)?.id === c.id}
                onPick={() => setPicked(c)}
                onDial={() => dial(c)}
                disabled={offline}
              />
            ))}
            {contactsFound.length === 0 && (
              <li className="py-4 text-center text-xs text-text-muted">
                {typedNumber
                  ? t("newCall.callNumber", { number: formatPhone(typedNumber) })
                  : t("newCall.noMatch")}
              </li>
            )}
          </ul>
        )}

        {view.tab === "keypad" && (
          <>
            <p className="min-h-4 text-mini text-call-link" aria-live="polite">
              {keypadMatch && t("newCall.contactFound", { name: partyLabel(keypadMatch) })}
            </p>
            <KeypadGrid onPress={(key) => dispatch({ type: "pressDigit", digit: key })} />
          </>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-fit items-center gap-1 rounded-md text-start text-micro text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50">
            {t("newCall.callingFrom")} <bdi>{formatPhone(line.phone)}</bdi> · {line.label}
            <ArrowDown2 className="size-3" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top">
            <DropdownMenuRadioGroup
              value={line.id}
              onValueChange={(id) => dispatch({ type: "setLine", lineId: id })}
            >
              {callerLines.map((l) => (
                <DropdownMenuRadioItem key={l.id} value={l.id}>
                  {l.label} · <bdi>{formatPhone(l.phone)}</bdi>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {offline && <p className="text-micro text-negative">{t("newCall.offline")}</p>}
        <ActionButton
          type="submit"
          tone="brand"
          className="w-full flex-none"
          disabled={!target || offline}
        >
          {t("newCall.call")}
        </ActionButton>
      </form>
    </CardShell>
  );
}

const RECENT_ICON: Record<RecentCall["kind"], AppIcon> = {
  outgoing: CallOutgoing,
  incoming: CallIncoming,
  missed: CallRemove,
  voicemail: CallRemove,
  internal: CallOutgoing,
};

function RecentRow({
  call,
  ...rest
}: {
  call: RecentCall;
  selected: boolean;
  onPick: () => void;
  onDial: () => void;
  disabled: boolean;
}) {
  const t = useTranslations("Softphone");
  const missed = call.kind === "missed" || call.kind === "voicemail";
  const Icon = RECENT_ICON[call.kind];
  const parts = [
    call.kind === "voicemail"
      ? t("newCall.kind.voicemail", { time: formatDuration(call.durationSec ?? 0) })
      : t(`newCall.kind.${call.kind}`),
    call.kind === "internal" ? t("newCall.ext", { ext: call.ext ?? "" }) : null,
    call.durationSec !== undefined && call.kind !== "voicemail"
      ? formatDuration(call.durationSec)
      : null,
    call.at || null,
  ].filter(Boolean);

  return (
    <PartyRow
      party={call.party}
      missed={missed}
      detail={
        <>
          <Icon className="size-[11px] shrink-0" />
          {parts.join(" · ")}
        </>
      }
      {...rest}
    />
  );
}

function PartyRow({
  party,
  detail,
  missed = false,
  selected,
  onPick,
  onDial,
  disabled,
}: {
  party: Party;
  detail: React.ReactNode;
  missed?: boolean;
  selected: boolean;
  onPick: () => void;
  onDial: () => void;
  disabled: boolean;
}) {
  const t = useTranslations("Softphone");
  const name = partyLabel(party);
  return (
    <li
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg p-2 transition-colors",
        selected ? "bg-surface-muted" : "hover:bg-surface-muted/60",
      )}
    >
      <button
        type="button"
        onClick={onPick}
        aria-pressed={selected}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md text-start outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <RowAvatar initials={party.initials} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              "truncate font-heading text-body-xxs font-semibold",
              missed ? "text-negative" : "text-text-strong",
            )}
          >
            {party.name ? name : <bdi>{name}</bdi>}
          </span>
          <span
            className={cn(
              "flex items-center gap-1 truncate text-micro",
              missed ? "text-negative" : "text-text-muted",
            )}
          >
            {detail}
          </span>
        </span>
      </button>
      <RoundIconButton
        tone="quiet"
        size={30}
        icon={Call}
        aria-label={t("newCall.callName", { name })}
        onClick={onDial}
        disabled={disabled}
      />
    </li>
  );
}
