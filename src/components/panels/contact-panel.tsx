"use client";

import {
  Add,
  type AppIcon,
  TickCircle,
  Buildings2,
  Calendar,
  Call,
  DollarCircle,
  Location,
  More,
  ShieldTick,
  Sms,
  Text,
  User,
  UserAdd,
} from "@/components/icons";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { ChannelIcon } from "@/components/icons/channel-icon";
import type {
  AvatarTone,
  Channel,
  Contact,
  ContactActivity,
  ContactNote,
  ContactTicket,
  InternalChat,
  TeamAvatar,
} from "@/features/contacts/types";

const channels: Channel[] = ["call", "whatsapp", "instagram", "messenger"];

export interface ContactPanelProps {
  contact: Contact;
  tickets: ContactTicket[];
  internalChats: InternalChat[];
  notes: ContactNote[];
  activity: ContactActivity[];
  /** Channel whose messages the thread is showing (highlighted). */
  selectedChannel?: Channel | null;
  /** Click on a connected channel; leave out to make the rows static. */
  onChannelSelect?: (channel: Channel) => void;
}

/**
 * Customer details side panel (Figma component "Sidebar", 2406:65508).
 * Data comes in through props, so any screen (Chat center, Contacts, Live) can reuse it.
 */
export function ContactPanel({
  contact,
  tickets,
  internalChats,
  notes,
  activity,
  selectedChannel = null,
  onChannelSelect,
}: ContactPanelProps) {
  const t = useTranslations("Chat.contact");
  const tc = useTranslations("Chat");
  // The ticket of the open conversation starts selected.
  const [selectedTicket, setSelectedTicket] = useState(() => tickets.findIndex((tk) => tk.current));
  const [selectedChat, setSelectedChat] = useState(-1);
  const [selectedNote, setSelectedNote] = useState(-1);

  const details: [AppIcon, string, ReactNode][] = [
    [Buildings2, t("company"), contact.company],
    [User, t("role"), contact.role],
    [Call, t("phone"), <bdi key="p">{formatPhone(contact.phone)}</bdi>],
    [Sms, t("email"), <bdi key="e">{contact.email}</bdi>],
    [Location, t("address"), contact.address],
    [Calendar, t("created"), contact.created],
    [UserAdd, t("creator"), contact.creator],
    [ShieldTick, t("access"), contact.access],
  ];
  const requirements: [AppIcon, string, string][] = [
    [Text, t("segment"), contact.segment],
    [Text, t("company"), contact.company],
    [Calendar, t("createdDate"), contact.requirementDate],
    [DollarCircle, t("budget"), contact.budget],
  ];

  return (
    <aside
      aria-label={t("title")}
      className="flex min-h-0 flex-col overflow-y-auto rounded-[32px] bg-surface"
    >
      <div className="flex flex-col items-center px-6 pt-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-surface-muted text-lg font-semibold text-avatar-text">
          {contact.initials}
        </span>
        <h2 className="pt-4 text-xl font-semibold">{contact.name}</h2>
        <p className="pt-1 text-sm text-text-strong">
          {contact.role} ·<br />
          {contact.company}
        </p>
        <p className="pt-2 font-heading text-base font-semibold text-text-strong">
          <bdi>{formatPhone(contact.phone)}</bdi>
        </p>
        <div className="flex gap-2 pt-5">
          <RoundButton label={t("call")}>
            <Call className="size-4" />
          </RoundButton>
          <RoundButton label={tc("thread.more")}>
            <More className="size-4" />
          </RoundButton>
        </div>
      </div>

      <div className="flex flex-col px-5 pb-6">
        <Section title={t("channels")} addLabel={t("add", { item: t("channels") })}>
          <ul className="flex flex-col gap-1 ps-2 pt-2">
            {channels.map((ch) => {
              const handle = contact.handles[ch];
              const online = Boolean(handle) && contact.onlineChannels.includes(ch);
              const content = (
                <>
                  <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-text-strong">
                    <ChannelIcon view={ch} className="size-[18px]" />
                    <span
                      className={cn(
                        "absolute end-0 -top-0.5 size-2 rounded-full ring-2 ring-surface",
                        online ? "bg-online" : "bg-line-strong",
                      )}
                    />
                  </span>
                  <span className="w-[78px] shrink-0 text-sm text-text-muted">
                    {t(`channel.${ch}`)}
                  </span>
                </>
              );
              if (!handle) {
                return (
                  <li key={ch} className="flex items-center gap-3 px-2">
                    {content}
                    <button
                      type="button"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-line px-2 text-[13px] text-text-muted hover:bg-surface-muted"
                    >
                      <Add className="size-4" />
                      {t("addConnection")}
                    </button>
                  </li>
                );
              }
              const value = (
                <bdi className="min-w-0 truncate text-sm text-text-strong">
                  {ch === "call" || ch === "whatsapp" ? formatPhone(handle) : handle}
                </bdi>
              );
              if (!onChannelSelect) {
                return (
                  <li key={ch} className="flex items-center gap-3 px-2">
                    {content}
                    {value}
                  </li>
                );
              }
              const selected = selectedChannel === ch;
              return (
                <li key={ch}>
                  {/* Same states as the sidebar cards: hover = fill, selected = fill + border. */}
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={t("filterChannel", { channel: t(`channel.${ch}`) })}
                    onClick={() => onChannelSelect(ch)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border p-1 ps-2 text-start transition-[background-color] outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      selected
                        ? "border-line bg-surface-muted"
                        : "border-transparent hover:bg-surface-muted",
                    )}
                  >
                    {content}
                    {value}
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>

        <Section title={t("tickets")} addLabel={t("add", { item: t("tickets") })}>
          <div className="flex flex-col gap-2 pt-2">
            {tickets.map((tk, i) => (
              <Card key={i} selected={selectedTicket === i} onSelect={() => setSelectedTicket(i)}>
                <p className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-accent-text">{tk.id}</span>
                  <span
                    className={cn(
                      "rounded-full border px-1.5 text-xs leading-4 font-medium",
                      tk.priority === "high"
                        ? "border-negative-line bg-negative-bg text-negative"
                        : "border-line bg-surface-muted text-text-muted",
                    )}
                  >
                    {t(`priority.${tk.priority}`)}
                  </span>
                </p>
                <TitleSplit text={tk.title} />
              </Card>
            ))}
          </div>
        </Section>

        <Section title={t("details")}>
          <dl className="flex flex-col">
            {details.map(([Icon, label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[16px_72px_1fr] items-center gap-x-3 ps-2.5 pt-4"
              >
                <Icon className="size-4 text-text-muted" />
                <dt className="truncate text-sm text-text-muted">{label}</dt>
                <dd className="truncate text-sm text-text-strong">{value}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title={t("requirements")} addLabel={t("add", { item: t("requirements") })}>
          <dl className="flex flex-col">
            {requirements.map(([Icon, label, value], i) => (
              <div
                key={i}
                className="grid grid-cols-[16px_136px_1fr] items-center gap-x-2 ps-2 pt-4"
              >
                <Icon className="size-4 text-text-subtle" />
                <dt className="truncate text-sm text-text-muted">{label}</dt>
                <dd className="truncate text-sm text-text-strong">{value}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title={t("internalChat")} addLabel={t("add", { item: t("internalChat") })}>
          <div className="flex flex-col gap-2 pt-2">
            {internalChats.map((c, i) => (
              <Card key={i} selected={selectedChat === i} onSelect={() => setSelectedChat(i)}>
                <div className="flex items-center gap-2">
                  <p className="min-w-0 flex-1 truncate text-sm text-text-strong">{c.title}</p>
                  <AvatarStack members={c.members} size={c.unread > 0 ? "md" : "sm"} />
                  {c.unread > 0 && (
                    <span
                      aria-label={t("unread", { count: c.unread })}
                      className="flex size-[18px] items-center justify-center rounded-full bg-unread text-[11px] font-medium text-white"
                    >
                      {c.unread}
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-1.5">
                  <p className="min-w-0 flex-1 truncate text-xs text-accent-text">
                    {c.lastAuthor}: {c.lastText}
                  </p>
                  <span className="shrink-0 text-[11px] text-text-muted">{c.time}</span>
                </div>
                {c.resolved && (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-avatar-text">
                    <TickCircle className="size-3" />
                    {t("resolved")}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </Section>

        <Section title={t("notes")} addLabel={t("add", { item: t("notes") })}>
          <div className="flex flex-col gap-2 pt-3">
            {notes.map((n, i) => (
              <Card
                key={i}
                selected={selectedNote === i}
                onSelect={() => setSelectedNote(i)}
                className={cn(
                  "p-3",
                  // Pinned notes keep their amber look in every state.
                  n.pinned &&
                    "border-amber-200 bg-amber-50 hover:bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30 dark:hover:bg-amber-950/30",
                  n.pinned && selectedNote === i && "border-amber-300 dark:border-amber-700",
                )}
              >
                <p className="truncate text-sm text-text-strong">{n.text}</p>
                <div className="flex items-center gap-1.5">
                  <Avatar member={n.author} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-xs text-text-muted">
                    {n.author.name}
                  </span>
                  <span className="shrink-0 text-xs text-text-muted">
                    {n.ago}, {n.date}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </Section>

        <Section title={t("tags")} addLabel={t("add", { item: t("tags") })}>
          <div className="flex flex-wrap gap-2 pt-2">
            {contact.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-surface-muted px-2.5 py-1 text-[13px] text-avatar-text"
              >
                {tag}
              </span>
            ))}
          </div>
        </Section>

        <Section title={t("activity")}>
          <ul className="pt-1">
            {activity.map((a, i) => (
              <li key={i} className="flex gap-3 pt-3">
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    a.tone === "ai" ? "bg-ai" : "bg-brand",
                  )}
                />
                <span>
                  <span className="block text-sm text-text-strong">{a.text}</span>
                  <span className="block pt-1 text-xs text-text-muted">{a.meta}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </aside>
  );
}

const toneClass: Record<AvatarTone, string> = {
  blue: "bg-[#1556ff]",
  sky: "bg-sky-500",
  violet: "bg-violet-500",
  amber: "bg-amber-500",
};

function Avatar({ member, size }: { member: TeamAvatar; size: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-medium text-white ring-1 ring-line",
        size === "md" ? "size-7 text-[11px]" : "size-[22px] text-[9px]",
        toneClass[member.tone],
      )}
    >
      {member.initials}
    </span>
  );
}

function AvatarStack({ members, size }: { members: TeamAvatar[]; size: "sm" | "md" }) {
  return (
    <span className="flex shrink-0 -space-x-2 rtl:space-x-reverse">
      {members.map((m, i) => (
        <Avatar key={i} member={m} size={size} />
      ))}
    </span>
  );
}

/**
 * Selectable sidebar card (Figma "internal chat cart", 2408:78416):
 * default = no fill, hover = muted fill, selected = muted fill + border.
 */
function Card({
  selected,
  onSelect,
  className,
  children,
}: {
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full flex-col gap-1.5 rounded-2xl border px-3 py-2.5 text-start transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        selected ? "border-line bg-surface-muted" : "border-transparent hover:bg-surface-muted",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** "Review Ticket Support & Operations": the first two words muted, the rest strong (Figma). */
function TitleSplit({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <p className="truncate text-xs text-text-strong">
      <span className="text-text-muted">{words.slice(0, 2).join(" ")}</span>{" "}
      {words.slice(2).join(" ")}
    </p>
  );
}

function RoundButton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-[49px] items-center justify-center rounded-full border border-line text-text-strong hover:bg-surface-muted"
    >
      {children}
    </button>
  );
}

function Section({
  title,
  addLabel,
  children,
}: {
  title: string;
  addLabel?: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-5 border-t border-line pt-4">
      <div className="flex min-h-[34px] items-center justify-between">
        <h3 className="font-sans text-[15px] font-medium">{title}</h3>
        {addLabel && (
          <button
            type="button"
            aria-label={addLabel}
            className="flex size-[34px] items-center justify-center rounded-full border border-line text-text-strong hover:bg-surface-muted"
          >
            <Add className="size-4" />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
