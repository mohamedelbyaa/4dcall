import { useTranslations } from "next-intl";
import { EmptyLine } from "@/components/shared/empty-state";
import { daysAgo, formatDate, formatTime } from "@/lib/format";
import type { AdminActivity } from "../../lib/types";
import { CardLink, DividedList, HomeCard } from "./home-card";

/** Latest admin changes from the audit log (Figma "Recent admin activity"). */
export function AdminActivityCard({
  activity,
  now,
  timeZone,
  locale,
}: {
  activity: AdminActivity[];
  now: Date;
  timeZone: string;
  locale: string;
}) {
  const t = useTranslations("Home.activity");

  const when = (iso: string) => {
    const days = daysAgo(iso, now, timeZone);
    const time = formatTime(iso, timeZone);
    if (days === 0) return time;
    if (days === 1) return t("yesterday", { time });
    return formatDate(iso, locale, timeZone);
  };

  return (
    <HomeCard
      title={t("title")}
      subtitle={t("subtitle")}
      action={<CardLink href="/organization">{t("link")}</CardLink>}
    >
      {activity.length === 0 ? (
        <EmptyLine>{t("empty")}</EmptyLine>
      ) : (
        <DividedList>
          {activity.map((a) => {
            const values = { ...a.values };
            if (values.role) values.role = t("role", { role: values.role });
            return (
              <li key={a.id} className="flex flex-col gap-[3px] py-2.5">
                <span className="text-mini font-medium text-text-strong">
                  {a.actor ?? t("system")}
                </span>
                <span className="text-micro text-text-muted">{t(`items.${a.key}`, values)}</span>
                <time dateTime={a.at} className="text-micro text-text-muted">
                  <bdi>{when(a.at)}</bdi>
                </time>
              </li>
            );
          })}
        </DividedList>
      )}
    </HomeCard>
  );
}
