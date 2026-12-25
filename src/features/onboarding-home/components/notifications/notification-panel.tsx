"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Notification, Setting4 } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/hooks/use-now";
import { Link } from "@/i18n/navigation";
import { daysAgo, formatAgo, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { notificationIcon, useNotificationText } from "../../hooks/use-notification-text";
import { useNotifications } from "../../hooks/use-notifications";
import {
  groupBy,
  inTab,
  panelTabs,
  unreadCount,
  type AppNotification,
  type PanelTab,
} from "../../lib/notifications";
import { loadNotifications, markNotifications } from "../../services/notifications";

/** The header's bell and its panel (Figma N1). The panel shows the newest; the page has them all. */
export function NotificationBell() {
  const t = useTranslations("Notifications");
  const [open, setOpen] = useState(false);
  const { items } = useNotifications();
  const unread = unreadCount(items);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="quiet"
          size="icon"
          aria-label={unread ? t("bellUnread", { count: unread }) : t("title")}
          className="relative"
        >
          <Notification className="size-[18px]" />
          {unread > 0 && (
            <span className="absolute end-2 top-2 size-1.5 rounded-full bg-negative-line ring-2 ring-page" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={12}
        aria-label={t("title")}
        className="flex w-[min(400px,calc(100vw-1.5rem))] flex-col overflow-hidden p-0"
      >
        <Panel onClose={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Notifications");
  const { items, state, loadedAt, timeZone } = useNotifications();
  const [tab, setTab] = useState<PanelTab>("all");
  const unread = unreadCount(items);
  return (
    <>
      <div className="flex items-center gap-2 px-4 pt-4 pb-3">
        <h2 className="flex-1 text-h9 font-semibold">{t("title")}</h2>
        <button
          type="button"
          disabled={unread === 0}
          onClick={() => markNotifications(true)}
          className="rounded-md text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 disabled:text-text-subtle disabled:no-underline"
        >
          {t("markAll")}
        </button>
        <Button variant="quiet" size="icon" asChild className="size-8">
          <Link href="/profile/notifications" aria-label={t("settings")} onClick={onClose}>
            <Setting4 className="size-4" />
          </Link>
        </Button>
      </div>
      <div role="group" aria-label={t("show")} className="flex flex-wrap gap-1 px-4 pb-3">
        {panelTabs.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "h-7 rounded-full border px-3 text-mini outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              tab === key
                ? "border-transparent bg-(--strong-bg) bg-(image:--strong-image) text-(--strong-fg)"
                : "border-line text-text-muted hover:text-text-strong",
            )}
          >
            {t(`tabs.${key}`)}
            {key === "all" && unread > 0 && <> · {formatNumber(unread)}</>}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-line">
        {state === "failed" ? (
          <Failed />
        ) : state !== "ready" ? (
          <PanelSkeleton />
        ) : (
          <PanelList
            items={items.filter((n) => inTab(n, tab))}
            loadedAt={loadedAt}
            timeZone={timeZone}
            onOpen={onClose}
          />
        )}
      </div>
      <Link
        href="/notifications"
        onClick={onClose}
        className="border-t border-line py-3 text-center text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        {t("viewAll")}
      </Link>
    </>
  );
}

function PanelList({
  items,
  loadedAt,
  timeZone,
  onOpen,
}: {
  items: AppNotification[];
  loadedAt: number;
  timeZone: string;
  onOpen: () => void;
}) {
  const t = useTranslations("Notifications");
  const now = useNow(loadedAt);
  if (items.length === 0) {
    return <EmptyState icon={Notification} title={t("empty")} description={t("emptyBody")} />;
  }
  return groupBy(items, (n) =>
    daysAgo(n.at, new Date(now), timeZone) <= 0 ? "today" : "earlier",
  ).map((group) => (
    <section key={group.key} aria-label={t(group.key)}>
      <GroupTitle className="px-4">{t(group.key)}</GroupTitle>
      <ul>
        {group.items.map((n) => (
          <li key={n.id}>
            <NotificationRow notification={n} now={now} onOpen={onOpen} className="px-4 py-3" />
          </li>
        ))}
      </ul>
    </section>
  ));
}

export function GroupTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={cn("pt-3 pb-1.5 text-micro font-medium text-text-muted uppercase", className)}>
      {children}
    </h3>
  );
}

/** Icon, two lines and the time. Opening it reads it. */
export function NotificationRow({
  notification: n,
  now,
  onOpen,
  className,
}: {
  notification: AppNotification;
  now: number;
  onOpen?: () => void;
  className?: string;
}) {
  const t = useTranslations("Notifications");
  const locale = useLocale();
  const textOf = useNotificationText();
  const { title, line } = textOf(n);
  const Icon = notificationIcon[n.kind];
  const content = (
    <>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-text-muted">
        <Icon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn("text-body-xxs text-text-strong", n.read ? "font-normal" : "font-medium")}
        >
          {title}
        </span>
        <span className="text-micro text-text-muted">{line}</span>
        <span className="text-micro text-text-subtle">{formatAgo(n.at, now, locale)}</span>
      </span>
      {!n.read && (
        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-status-available">
          <span className="sr-only">{t("unread")}</span>
        </span>
      )}
    </>
  );
  const look = cn(
    "flex w-full items-start gap-3 text-start outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset",
    !n.read && "bg-positive-bg/50",
    className,
  );
  const open = () => {
    markNotifications(true, new Set([n.id]));
    if (n.href) onOpen?.();
  };
  return n.href ? (
    <Link href={n.href} className={look} onClick={open}>
      {content}
    </Link>
  ) : (
    <button type="button" className={look} onClick={open}>
      {content}
    </button>
  );
}

function Failed() {
  const t = useTranslations("Notifications");
  const common = useTranslations("Common");
  return (
    <EmptyState
      icon={Notification}
      title={t("loadError")}
      description={common("loadErrorBody")}
      action={
        <Button variant="outline" className="rounded-xl" onClick={() => void loadNotifications()}>
          {common("retry")}
        </Button>
      }
    />
  );
}

function PanelSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5 p-4">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
