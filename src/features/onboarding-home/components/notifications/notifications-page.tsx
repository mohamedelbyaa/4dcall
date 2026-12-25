"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Notification, SearchZoomOut1 } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadError } from "@/components/shared/load-error";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useNow } from "@/hooks/use-now";
import { Link } from "@/i18n/navigation";
import { daysAgo, formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useNotifications } from "../../hooks/use-notifications";
import {
  countByType,
  groupBy,
  notificationTypes,
  typeOf,
  unreadCount,
  type AppNotification,
  type NotificationType,
} from "../../lib/notifications";
import { loadNotifications, markNotifications } from "../../services/notifications";
import { GroupTitle, NotificationRow } from "./notification-panel";

/** Every notification, with filters and actions on several at once (Figma N2). */
export function NotificationsPage() {
  const t = useTranslations("Notifications");
  const common = useTranslations("Common");
  const { items, state, loadedAt, timeZone } = useNotifications();
  if (state === "failed") {
    return (
      <LoadError
        title={t("loadError")}
        body={common("loadErrorBody")}
        retryLabel={common("retry")}
        onRetry={() => void loadNotifications()}
      />
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        subtitle={
          state === "ready"
            ? `${t("count", { count: items.length })} · ${t("countUnread", { count: unreadCount(items) })}`
            : t("subtitle")
        }
        actions={
          <Button asChild variant="outline" className="h-10 rounded-xl px-4">
            <Link href="/profile/notifications">{t("settings")}</Link>
          </Button>
        }
      />
      {state === "ready" ? (
        <NotificationList items={items} loadedAt={loadedAt} timeZone={timeZone} />
      ) : (
        <div className="grid gap-3 lg:grid-cols-[230px_minmax(0,1fr)]" aria-busy="true">
          <Skeleton className="h-72 rounded-[32px]" />
          <Skeleton className="h-[560px] rounded-[32px]" />
        </div>
      )}
    </div>
  );
}

function NotificationList({
  items,
  loadedAt,
  timeZone,
}: {
  items: AppNotification[];
  loadedAt: number;
  timeZone: string;
}) {
  const t = useTranslations("Notifications");
  const list = useTranslations("Common.list");
  const locale = useLocale();
  const now = useNow(loadedAt);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [types, setTypes] = useState<ReadonlySet<NotificationType>>(new Set(notificationTypes));
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());

  const counts = countByType(items);
  const shown = items.filter((n) => types.has(typeOf(n)) && (!unreadOnly || !n.read));
  // One that a filter hides must not change with the ones on screen.
  const selected = new Set(shown.filter((n) => picked.has(n.id)).map((n) => n.id));

  const toggle = <T,>(set: ReadonlySet<T>, value: T) => {
    const next = new Set(set);
    if (!next.delete(value)) next.add(value);
    return next;
  };
  const mark = (read: boolean) => {
    markNotifications(read, selected);
    setPicked(new Set());
  };
  const dayTitle = (days: number, at: string) =>
    days <= 0 ? t("today") : days === 1 ? t("yesterday") : formatDate(at, locale, timeZone);

  return (
    <div className="grid items-start gap-3 lg:grid-cols-[230px_minmax(0,1fr)]">
      <section
        aria-label={t("filters")}
        className="flex flex-col gap-4 rounded-[32px] bg-surface p-5 lg:sticky lg:top-5"
      >
        <h2 className="text-h9 font-semibold">{t("filters")}</h2>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="unread-only" className="text-body-xxs font-normal">
            {t("unreadOnly")}
          </Label>
          <Switch id="unread-only" checked={unreadOnly} onCheckedChange={setUnreadOnly} />
        </div>
        <fieldset className="flex flex-col gap-3">
          <legend className="pb-3 text-micro font-medium text-text-muted uppercase">
            {t("type")}
          </legend>
          {notificationTypes.map((type) => (
            <div key={type} className="flex items-center gap-2.5">
              <Checkbox
                id={`type-${type}`}
                checked={types.has(type)}
                onCheckedChange={() => setTypes(toggle(types, type))}
              />
              <Label htmlFor={`type-${type}`} className="flex-1 text-body-xxs font-normal">
                {t(`types.${type}`)}
              </Label>
              <span className="text-micro text-text-muted">{formatNumber(counts[type])}</span>
            </div>
          ))}
        </fieldset>
      </section>

      <section
        aria-label={t("title")}
        className="min-w-0 overflow-hidden rounded-[32px] bg-surface"
      >
        {shown.length > 0 && (
          <div className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3">
            <Checkbox
              aria-label={t("selectAll")}
              checked={
                selected.size === shown.length ? true : selected.size > 0 ? "indeterminate" : false
              }
              onCheckedChange={() =>
                setPicked(
                  selected.size === shown.length ? new Set() : new Set(shown.map((n) => n.id)),
                )
              }
            />
            <p aria-live="polite" className="text-mini text-text-muted">
              {selected.size > 0 ? list("selected", { count: selected.size }) : t("selectAll")}
            </p>
            {selected.size > 0 && (
              <>
                <BarButton onClick={() => mark(true)}>{t("markRead")}</BarButton>
                <BarButton onClick={() => mark(false)}>{t("markUnread")}</BarButton>
              </>
            )}
            <Button
              className="ms-auto h-9 rounded-xl px-4 text-mini"
              disabled={unreadCount(items) === 0}
              onClick={() => markNotifications(true)}
            >
              {t("markAll")}
            </Button>
          </div>
        )}
        {shown.length === 0 ? (
          items.length === 0 ? (
            <EmptyState
              icon={Notification}
              title={t("empty")}
              description={t("emptyBody")}
              className="py-24"
            />
          ) : (
            <EmptyState
              icon={SearchZoomOut1}
              title={list("noResultsTitle")}
              description={t("noResultsBody")}
              className="py-24"
              action={
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => {
                    setUnreadOnly(false);
                    setTypes(new Set(notificationTypes));
                  }}
                >
                  {list("clearFilters")}
                </Button>
              }
            />
          )
        ) : (
          groupBy(shown, (n) => Math.max(0, daysAgo(n.at, new Date(now), timeZone))).map(
            (group) => (
              <section key={group.key} aria-label={dayTitle(group.key, group.items[0].at)}>
                <GroupTitle className="px-5">{dayTitle(group.key, group.items[0].at)}</GroupTitle>
                <ul className="divide-y divide-line">
                  {group.items.map((n) => (
                    <li key={n.id} className="flex items-stretch">
                      <label
                        className={cn(
                          "flex cursor-pointer items-start ps-5 pt-5",
                          !n.read && "bg-positive-bg/50",
                        )}
                      >
                        <Checkbox
                          aria-label={t("selectOne")}
                          checked={selected.has(n.id)}
                          onCheckedChange={() => setPicked(toggle(selected, n.id))}
                        />
                      </label>
                      <NotificationRow notification={n} now={now} className="py-3.5 ps-3.5 pe-5" />
                    </li>
                  ))}
                </ul>
              </section>
            ),
          )
        )}
      </section>
    </div>
  );
}

function BarButton(props: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className="rounded-md text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
      {...props}
    />
  );
}
