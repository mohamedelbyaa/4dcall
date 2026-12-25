import { useTranslations } from "next-intl";
import { TickCircle } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";
import type { SetupStep } from "../../lib/types";
import { DividedList, HomeCard } from "./home-card";

/**
 * Setup checklist (Figma "Organization setup", MOD-12 §4: stays on Admin home until
 * every required step is done). Open steps link straight to where they are fixed.
 */
export function SetupCard({ steps, className }: { steps: SetupStep[]; className?: string }) {
  const t = useTranslations("Home.setup");
  const done = steps.filter((s) => s.done).length;
  const percent = Math.round((done / steps.length) * 100);
  return (
    <HomeCard
      bare
      tour="setup"
      className={className}
      title={t("title")}
      subtitle={t("progress", { done: formatNumber(done), total: formatNumber(steps.length) })}
      action={<span className="text-brand text-sm font-semibold">{percent}%</span>}
    >
      <Progress value={percent} aria-label={t("title")} className="h-1" />
      <DividedList>
        {steps.map((s) => {
          // Plurals select on `count`; the digits shown come from `countText` (Western digits).
          const values: Record<string, string | number> = { ...s.detail };
          if (typeof s.detail?.count === "number") values.countText = formatNumber(s.detail.count);
          return (
            <li key={s.key} className="flex items-center gap-3 py-2.5">
              {s.done ? (
                <TickCircle variant="Bold" className="size-5 shrink-0 text-positive" />
              ) : (
                <span className="size-5 shrink-0 rounded-full border border-line-strong" />
              )}
              <span className="sr-only">{s.done ? t("done") : t("notDone")}</span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm text-text-strong">
                  {t(`steps.${s.key}.title`)}
                </span>
                <span className="truncate text-mini text-text-muted">
                  {t(`steps.${s.key}.detail`, values)}
                </span>
              </div>
              {!s.done && (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-mini font-semibold"
                >
                  <Link href={s.href}>{t("configure")}</Link>
                </Button>
              )}
            </li>
          );
        })}
      </DividedList>
    </HomeCard>
  );
}
