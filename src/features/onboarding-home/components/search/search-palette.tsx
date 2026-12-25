"use client";

import { Command } from "cmdk";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Add,
  Call,
  Chart2,
  Clock,
  Instagram,
  Messages2,
  MessageText,
  Messenger,
  Profile2User,
  SearchNormal1,
  Ticket as TicketIcon,
  Translate,
  UserAdd,
  Whatsapp,
  type AppIcon,
} from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import type { OrgViewer } from "@/features/organization";
import { breakReasons, useSoftphone, useStartCall } from "@/features/voice-telephony";
import { useRouter } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { useCommands } from "../../hooks/use-commands";
import { useShortcuts } from "../../hooks/use-shortcuts";
import { statusDot } from "../../hooks/use-status";
import { usePalette, type RecentItem } from "../../lib/palette-store";
import {
  completePhone,
  isEmpty,
  isPhoneQuery,
  shortcuts,
  splitMatch,
  type ContactHit,
  type ConversationHit,
  type SearchResults,
  type Shortcut,
  type TicketHit,
} from "../../lib/search";
import { searchAll } from "../../services/search";

const row =
  "group/row flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 outline-none data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50 data-[selected=true]:bg-surface-muted";

/** Search and commands over any page (Figma G1 – G7). Lives in the layout, once, with its shortcuts. */
export function SearchPalette({ viewer }: { viewer: OrgViewer }) {
  const t = useTranslations("Search");
  const locale = useLocale();
  const { open, page, query, close, setQuery } = usePalette();
  // A number reads left to right, also at the right-hand side of an Arabic field.
  const phone = isPhoneQuery(query);
  const [selected, setSelected] = useState("");
  const commands = useCommands(viewer);
  useShortcuts(commands);
  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent
        aria-describedby={undefined}
        className="mt-[max(1rem,10vh)] mb-auto max-h-[min(640px,80dvh)] max-w-[640px] gap-0 overflow-hidden rounded-3xl p-0"
      >
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>
        {page === "break" ? (
          <BreakReasons onDone={close} />
        ) : (
          <Command
            label={t("title")}
            loop
            shouldFilter={false}
            value={selected}
            onValueChange={setSelected}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <SearchNormal1 className="size-[18px] shrink-0 text-text-muted" />
              <Command.Input
                autoFocus
                value={query}
                onValueChange={setQuery}
                placeholder={t("placeholder")}
                dir={phone ? "ltr" : undefined}
                className={cn(
                  "h-14 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-text-muted",
                  phone && locale === "ar" && "text-end",
                )}
              />
              <Kbd>Esc</Kbd>
            </div>
            <Command.List className="min-h-0 flex-1 overflow-y-auto p-2">
              {query.trimStart().startsWith(">") ? (
                <Commands query={query.trimStart().slice(1)} commands={commands} />
              ) : query.trim() ? (
                <Results query={query.trim()} onSelected={setSelected} />
              ) : (
                <Start commands={commands} />
              )}
            </Command.List>
          </Command>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Group({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <Command.Group
      heading={
        <span className="flex items-center gap-1.5 px-3 pt-3 pb-1.5 text-micro font-medium text-text-muted uppercase">
          {title}
          {count !== undefined && <span>{formatNumber(count)}</span>}
        </span>
      }
    >
      {children}
    </Command.Group>
  );
}

function Row({
  value,
  icon: Icon,
  start,
  title,
  line,
  end,
  disabled,
  onSelect,
}: {
  value: string;
  icon?: AppIcon;
  /** Instead of the icon. */
  start?: ReactNode;
  title: ReactNode;
  line?: ReactNode;
  end?: ReactNode;
  disabled?: boolean;
  onSelect?: () => void;
}) {
  return (
    <Command.Item value={value} disabled={disabled} onSelect={onSelect} className={row}>
      {start ??
        (Icon && (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-text-muted group-data-[selected=true]/row:bg-surface">
            <Icon className="size-4" />
          </span>
        ))}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-body-xxs font-medium text-text-strong">{title}</span>
        {line && <span className="truncate text-micro text-text-muted">{line}</span>}
      </span>
      {end}
    </Command.Item>
  );
}

/** The keys of a command, e.g. N T. */
function Keys({ of }: { of: Shortcut }) {
  return (
    <KbdGroup dir="ltr" className="max-sm:hidden">
      {shortcuts[of].map((code) => (
        <Kbd key={code}>{code.replace("Key", "")}</Kbd>
      ))}
    </KbdGroup>
  );
}

const recentIcon: Record<RecentItem["kind"], AppIcon> = {
  contact: Profile2User,
  conversation: Messages2,
  ticket: TicketIcon,
};

/** Nothing typed yet: what was opened last, and where to go (Figma G1). */
function Start({ commands }: { commands: ReturnType<typeof useCommands> }) {
  const t = useTranslations("Search");
  const nav = useTranslations("Nav");
  const recent = usePalette((s) => s.recent);
  const open = useOpen();
  return (
    <>
      {recent.length > 0 && (
        <Group title={t("recent")}>
          {recent.map((item) => (
            <Row
              key={item.id}
              value={`recent-${item.id}`}
              icon={recentIcon[item.kind]}
              title={<bdi>{item.title}</bdi>}
              line={<bdi>{item.line}</bdi>}
              onSelect={() => open(item.href, item)}
            />
          ))}
        </Group>
      )}
      <Group title={t("quickActions")}>
        <Row
          value="new-ticket"
          icon={Add}
          title={t("commands.newTicket")}
          end={<Keys of="newTicket" />}
          onSelect={commands.newTicket}
        />
        <Row
          value="call"
          icon={Call}
          title={t("commands.call")}
          end={<Keys of="call" />}
          onSelect={commands.call}
        />
      </Group>
      <Group title={t("goTo")}>
        <Row value="chat" icon={Messages2} title={nav("chat")} onSelect={() => open("/chat")} />
        <Row
          value="tickets"
          icon={TicketIcon}
          title={nav("tickets")}
          onSelect={() => open("/tickets")}
        />
        <Row
          value="contacts"
          icon={Profile2User}
          title={nav("contacts")}
          onSelect={() => open("/contacts")}
        />
        {commands.stats && (
          <Row value="stats" icon={Chart2} title={t("myStats")} onSelect={commands.stats} />
        )}
      </Group>
    </>
  );
}

/** ">": things to do instead of things to find (Figma G5). */
function Commands({
  query,
  commands,
}: {
  query: string;
  commands: ReturnType<typeof useCommands>;
}) {
  const t = useTranslations("Search");
  const common = useTranslations("Common");
  const statusName = useTranslations("Softphone.status");
  const reasons = useTranslations("AccountMenu.reasons");
  const status = useSoftphone((s) => s.status);
  const reason = useSoftphone((s) => s.breakReason);
  const now = t("commands.now", {
    status: reason ? `${statusName(status)} · ${reasons(reason)}` : statusName(status),
  });
  const dot = (of: "available" | "break") => (
    <span className="flex size-8 shrink-0 items-center justify-center">
      <span className={cn("size-2.5 rounded-full", statusDot[of])} />
    </span>
  );
  const all: (Omit<Parameters<typeof Row>[0], "title" | "value"> & {
    id: Shortcut | "newConversation";
    title: string;
  })[] = [
    {
      id: "newTicket",
      icon: TicketIcon,
      title: t("commands.newTicket"),
      line: t("commands.newTicketHint"),
    },
    {
      id: "newConversation",
      icon: MessageText,
      title: t("commands.newConversation"),
      line: t("commands.newConversationHint"),
      end: <Badge variant="neutral">{common("soon")}</Badge>,
    },
    { id: "call", icon: Call, title: t("commands.call"), line: t("commands.callHint") },
    { id: "available", start: dot("available"), title: t("commands.available"), line: now },
    {
      id: "break",
      start: dot("break"),
      title: t("commands.break"),
      line: t("commands.breakHint"),
    },
    { id: "stats", icon: Chart2, title: t("commands.stats") },
    { id: "language", icon: Translate, title: t("commands.language") },
  ];
  const q = query.trim().toLowerCase();
  const shown = all.filter(
    (c) =>
      c.title.toLowerCase().includes(q) &&
      // An owner has no stats page; the rest stay visible while they can't run.
      (c.id !== "stats" || commands.stats),
  );
  if (shown.length === 0) return <NoResults query={q} body={t("noCommands")} />;
  return (
    <Group title={t("commandsTitle")}>
      {shown.map(({ id, ...c }) => {
        const run = id === "newConversation" ? undefined : commands[id];
        return (
          <Row
            key={id}
            value={id}
            {...c}
            disabled={!run}
            onSelect={run}
            end={c.end ?? (id !== "newConversation" && <Keys of={id} />)}
          />
        );
      })}
    </Group>
  );
}

function useOpen() {
  const router = useRouter();
  const { close, remember } = usePalette.getState();
  return (href: string, item?: RecentItem) => {
    if (item) remember(item);
    close();
    router.push(href);
  };
}

/** The newest answer, and whether it belongs to what is typed now. */
function useResults(query: string, includeClosed: boolean) {
  const [answer, setAnswer] = useState<{ key: string; results: SearchResults | null }>();
  const [attempt, setAttempt] = useState(0);
  const key = `${query}|${includeClosed}|${attempt}`;
  useEffect(() => {
    let stale = false;
    // Wait for a short pause in the typing.
    const timer = window.setTimeout(() => {
      searchAll(query, includeClosed).then(
        (results) => !stale && setAnswer({ key, results }),
        () => !stale && setAnswer({ key, results: null }),
      );
    }, 150);
    return () => {
      stale = true;
      window.clearTimeout(timer);
    };
  }, [query, includeClosed, key]);
  return {
    results: answer?.results,
    /** Changes with every new answer. */
    answerKey: answer?.key,
    loading: answer?.key !== key,
    retry: () => setAttempt((n) => n + 1),
  };
}

function Results({ query, onSelected }: { query: string; onSelected: (value: string) => void }) {
  const t = useTranslations("Search");
  const common = useTranslations("Common");
  const [includeClosed, setIncludeClosed] = useState(false);
  const { results, answerKey, loading, retry } = useResults(query, includeClosed);
  const rows = useRef<HTMLDivElement>(null);
  // A new answer starts at its first row, even when the row selected before is still in it.
  useEffect(() => {
    const first = rows.current?.querySelector("[cmdk-item]:not([aria-disabled=true])");
    if (first) onSelected(first.getAttribute("data-value") ?? "");
  }, [answerKey, onSelected]);

  if (results === null && !loading) {
    return (
      <div role="alert" className="flex flex-col items-center gap-2 py-12 text-center">
        <p className="text-sm font-medium">{t("failed")}</p>
        <p className="text-mini text-text-muted">{common("loadErrorBody")}</p>
        <Button variant="outline" className="mt-2 rounded-xl" onClick={retry}>
          {common("retry")}
        </Button>
      </div>
    );
  }
  // While typing goes on, the last results stay instead of flashing.
  if (!results) return <Searching />;

  const phone = isPhoneQuery(query);
  if (isEmpty(results) && !phone) {
    if (loading) return <Searching />;
    return (
      <>
        <NoResults query={query} body={t("noResultsBody")} />
        {!includeClosed && (
          <Group title={t("try")}>
            <Row
              value="closed"
              icon={TicketIcon}
              title={t("includeClosed")}
              onSelect={() => setIncludeClosed(true)}
            />
          </Group>
        )}
      </>
    );
  }
  return (
    <div ref={rows} aria-busy={loading}>
      {results.contacts.length > 0 && (
        <Group title={t("contacts")} count={results.contacts.length}>
          {results.contacts.map((c) => (
            <ContactRow key={c.id} contact={c} query={query} />
          ))}
        </Group>
      )}
      {phone && <ThisNumber query={query} known={results.contacts} />}
      {results.tickets.length > 0 && results.linked && (
        <TicketGroup hits={results.tickets} query={query} />
      )}
      {results.linked && (
        <Group title={t("linked")}>
          <ConversationRow conversation={results.linked} query="" />
        </Group>
      )}
      {results.conversations.length > 0 && (
        <Group title={t("conversations")} count={results.conversations.length}>
          {results.conversations.map((c) => (
            <ConversationRow key={c.id} conversation={c} query={query} />
          ))}
        </Group>
      )}
      {results.tickets.length > 0 && !results.linked && (
        <TicketGroup hits={results.tickets} query={query} />
      )}
    </div>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const [before, match, after] = splitMatch(text, query);
  return (
    <bdi>
      {before}
      {match && <mark className="bg-transparent font-semibold text-positive">{match}</mark>}
      {after}
    </bdi>
  );
}

const channelIcon = { whatsapp: Whatsapp, instagram: Instagram, messenger: Messenger } as const;

function ContactRow({ contact: c, query }: { contact: ContactHit; query: string }) {
  const t = useTranslations("Search");
  const channelName = useTranslations("Chat.badge");
  const open = useOpen();
  const startCall = useStartCall();
  const phone = c.phone ? formatPhone(c.phone) : null;
  const item: RecentItem = {
    id: c.id,
    kind: "contact",
    title: c.name,
    line: c.company || (phone ?? ""),
    href: `/contacts/${c.id}`,
  };
  return (
    <Row
      value={`contact-${c.id}`}
      start={<InitialsAvatar initials={initialsOf(c.name)} size="sm" />}
      title={<Highlight text={c.name} query={query} />}
      line={
        <>
          {phone && <bdi dir="ltr">{phone}</bdi>}
          {phone && c.company && " · "}
          {c.company && <Highlight text={c.company} query={query} />}
        </>
      }
      onSelect={() => open(item.href, item)}
      end={
        // Shortcuts for the mouse; from the keyboard, the contact's own page has the same actions.
        <span className="hidden gap-1.5 group-data-[selected=true]/row:flex">
          {c.phone && (
            <RoundAction
              label={t("callName", { name: c.name })}
              onClick={() => {
                usePalette.getState().close();
                startCall({ name: c.name, initials: initialsOf(c.name), phone: c.phone ?? "" });
              }}
            >
              <Call className="size-4" />
            </RoundAction>
          )}
          {c.conversationId &&
            c.channels.map((channel) => {
              const Icon = channelIcon[channel];
              return (
                <RoundAction
                  key={channel}
                  label={channelName(channel)}
                  onClick={() => open(`/chat?conversation=${c.conversationId}`, item)}
                >
                  <Icon className="size-4" />
                </RoundAction>
              );
            })}
        </span>
      }
    />
  );
}

function RoundAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="flex size-8 items-center justify-center rounded-full border border-line bg-surface text-text-strong hover:bg-surface-muted"
    >
      {children}
    </button>
  );
}

/** Call or save the number being typed (Figma G3). */
function ThisNumber({ query, known }: { query: string; known: ContactHit[] }) {
  const t = useTranslations("Search");
  const open = useOpen();
  const startCall = useStartCall();
  const phone = completePhone(query);
  const contact = known.find((c) => c.phone === phone);
  const shown = `\u2066${phone ? formatPhone(phone) : query}\u2069`;
  return (
    <Group title={t("thisNumber")}>
      <Row
        value="call-number"
        icon={Call}
        title={t("callNumber", { phone: shown })}
        line={phone ? undefined : t("finishNumber")}
        disabled={!phone}
        onSelect={() => {
          if (!phone) return;
          usePalette.getState().close();
          startCall({
            name: contact?.name,
            initials: contact ? initialsOf(contact.name) : "#",
            phone,
          });
        }}
      />
      {!contact && (
        <Row
          value="add-contact"
          icon={UserAdd}
          title={t("addContact")}
          disabled={!phone}
          onSelect={() => phone && open(`/contacts?new=${encodeURIComponent(phone)}`)}
        />
      )}
    </Group>
  );
}

function ConversationRow({
  conversation: c,
  query,
}: {
  conversation: ConversationHit;
  query: string;
}) {
  const channelName = useTranslations("Chat.badge");
  const status = useTranslations("Chat.status");
  const open = useOpen();
  const href = `/chat?conversation=${c.id}`;
  return (
    <Row
      value={`conversation-${c.id}`}
      icon={Messages2}
      title={<Highlight text={c.name} query={query} />}
      line={
        <>
          <Highlight text={c.preview} query={query} />
          {c.channels[0] && <> · {channelName(c.channels[0])}</>} · <bdi>{c.time}</bdi>
        </>
      }
      end={
        <Badge variant={c.status === "resolved" ? "positive" : "neutral"}>{status(c.status)}</Badge>
      }
      onSelect={() =>
        open(href, { id: c.id, kind: "conversation", title: c.name, line: c.preview, href })
      }
    />
  );
}

const ticketBadge = {
  new: "warning",
  open: "neutral",
  inProgress: "neutral",
  waiting: "warning",
  resolved: "positive",
  closed: "neutral",
} as const;

function TicketGroup({ hits, query }: { hits: TicketHit[]; query: string }) {
  const t = useTranslations("Search");
  const ticketText = useTranslations("Tickets.status");
  const open = useOpen();
  return (
    <Group title={t("tickets")} count={hits.length}>
      {hits.map(({ ticket: k, assignee }) => {
        const href = `/tickets/${k.id}`;
        return (
          <Row
            key={k.id}
            value={`ticket-${k.id}`}
            icon={TicketIcon}
            title={
              <>
                <Highlight text={k.id} query={query} /> ·{" "}
                <Highlight text={k.subject} query={query} />
              </>
            }
            line={
              <>
                <Highlight text={k.requester.name} query={query} />
                {assignee && <> · {t("assignedTo", { name: assignee })}</>}
              </>
            }
            end={<Badge variant={ticketBadge[k.status]}>{ticketText(k.status)}</Badge>}
            onSelect={() =>
              open(href, {
                id: k.id,
                kind: "ticket",
                title: `${k.id} · ${k.subject}`,
                line: k.requester.name,
                href,
              })
            }
          />
        );
      })}
    </Group>
  );
}

function NoResults({ query, body }: { query: string; body: string }) {
  const t = useTranslations("Search");
  return (
    <div role="status" className="flex flex-col items-center gap-1 px-6 py-10 text-center">
      <p className="text-sm font-medium">{t("noResults", { query })}</p>
      <p className="text-mini text-text-muted">{body}</p>
    </div>
  );
}

function Searching() {
  const t = useTranslations("Search");
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-4 px-3 py-3">
      <p className="text-micro font-medium text-text-muted uppercase">{t("searching")}</p>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** "S B" or the command: the reason comes before the break. */
function BreakReasons({ onDone }: { onDone: () => void }) {
  const t = useTranslations("AccountMenu");
  const setStatus = useSoftphone((s) => s.setStatus);
  return (
    <Command label={t("breakReason")} loop className="flex flex-col p-2">
      {/* Holds the keyboard for the list; five reasons need no search field. */}
      <Command.Input autoFocus aria-label={t("breakReason")} className="sr-only" readOnly />
      <Command.List>
        <Group title={t("breakReason")}>
          {breakReasons.map((r) => (
            <Row
              key={r}
              value={r}
              icon={Clock}
              title={t(`reasons.${r}`)}
              onSelect={() => {
                setStatus("break", r);
                onDone();
              }}
            />
          ))}
        </Group>
      </Command.List>
    </Command>
  );
}
