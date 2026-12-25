import { useTranslations } from "next-intl";
import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/format";
import type { UsageMeter } from "../lib/types";

/** One bar per allowance of the plan. */
export function PlanMeters({ meters }: { meters: UsageMeter[] }) {
  const t = useTranslations("Billing");
  return (
    <ul className="flex flex-col gap-3">
      {meters.map((m) => {
        const label = t(`meters.${m.key}`);
        const usage = t("usage", { used: formatNumber(m.used), limit: formatNumber(m.limit) });
        return (
          <li key={m.key} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <span className="truncate text-mini text-text-strong">{label}</span>
              <span className="shrink-0 text-micro text-text-muted">{usage}</span>
            </div>
            <Progress
              value={Math.min(100, (m.used / m.limit) * 100)}
              aria-label={`${label}: ${usage}`}
            />
          </li>
        );
      })}
    </ul>
  );
}
