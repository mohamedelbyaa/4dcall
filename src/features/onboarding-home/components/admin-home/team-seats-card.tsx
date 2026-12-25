import { useTranslations } from "next-intl";
import type { PlanUsage } from "@/features/account";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TeamSeats } from "../../lib/types";
import { CardLink, DividedList, HomeCard } from "./home-card";

/** Warn about the plan limit once this few seats are left. */
const SEAT_WARNING_AT = 5;

/** People per role and seat headroom (Figma "Team & seats"). */
export function TeamSeatsCard({ team, plan }: { team: TeamSeats; plan: PlanUsage }) {
  const t = useTranslations("Home.team");
  const billing = useTranslations("Billing");
  const left = plan.seats.total - plan.seats.used;
  const rows = [
    { key: "admins", count: team.admins, dot: "bg-accent-text" },
    { key: "supervisors", count: team.supervisors, dot: "bg-ai" },
    { key: "agents", count: team.agents, dot: "bg-positive" },
    { key: "invited", count: team.invited, dot: "bg-call-hold" },
  ] as const;

  return (
    <HomeCard
      title={t("title")}
      subtitle={t("subtitle", {
        seats: formatNumber(plan.seats.total),
        plan: billing(`plans.${plan.plan}.name`),
      })}
      action={<CardLink href="/organization">{t("link")}</CardLink>}
    >
      <DividedList>
        {rows.map((r) => (
          <li key={r.key} className="flex items-center gap-2.5 py-3">
            <span className={cn("size-1.5 shrink-0 rounded-full", r.dot)} />
            <span className="flex-1 truncate text-mini text-text-strong">{t(r.key)}</span>
            <span className="text-sm text-text-strong tabular-nums">{formatNumber(r.count)}</span>
          </li>
        ))}
      </DividedList>
      {left <= SEAT_WARNING_AT && (
        <p className="flex items-start gap-2 rounded-xl border border-warning-line bg-warning-bg px-3 py-2.5 text-micro text-warning">
          <span className="mt-1 size-1.5 shrink-0 rounded-full bg-call-hold" />
          {t("seatWarning", {
            left,
            next: plan.seats.total + 1,
            nextText: formatNumber(plan.seats.total + 1),
          })}
        </p>
      )}
    </HomeCard>
  );
}
