import { useTranslations } from "next-intl";
import { CloudCross, Warning2 } from "@/components/icons";
import { EmptyLine } from "@/components/shared/empty-state";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import type { OperationalAlert } from "../../lib/types";
import { HomeCard } from "./home-card";

const tone = {
  warning: { box: "border-warning-line bg-warning-bg text-warning", icon: Warning2 },
  negative: { box: "border-negative-line bg-negative-bg text-negative", icon: CloudCross },
} as const;

/**
 * Things that need an admin now (Figma "Operational alerts"). Each alert links
 * straight to the fix (MOD-12 §4).
 */
export function AlertsCard({
  alerts,
  className,
}: {
  alerts: OperationalAlert[];
  className?: string;
}) {
  const t = useTranslations("Home.alerts");
  return (
    <HomeCard
      bare
      className={className}
      title={t("title")}
      action={
        alerts.length > 0 && (
          <span className="rounded-full bg-warning-bg px-2.5 py-1 text-mini font-semibold text-warning">
            {t("open", { count: formatNumber(alerts.length) })}
          </span>
        )
      }
    >
      {alerts.length === 0 ? (
        <EmptyLine>{t("empty")}</EmptyLine>
      ) : (
        <ul className="flex flex-col gap-3">
          {alerts.map((a) => {
            const { box, icon: Icon } = tone[a.tone];
            const values = { ...a.values };
            if (values.number) values.number = formatPhone(values.number);
            return (
              <li key={a.id}>
                <Link
                  href={a.href}
                  className={cn(
                    "flex gap-2 rounded-2xl border p-3 outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/50",
                    box,
                  )}
                >
                  <Icon className="mt-0.5 size-4 shrink-0" />
                  <span className="flex min-w-0 flex-col gap-1 text-mini">
                    <span className="font-semibold">{t(`items.${a.key}.title`)}</span>
                    <span>
                      {t.rich(`items.${a.key}.body`, {
                        ...values,
                        num: (chunks) => <bdi>{chunks}</bdi>,
                      })}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </HomeCard>
  );
}
