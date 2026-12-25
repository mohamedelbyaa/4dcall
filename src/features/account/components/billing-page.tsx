"use client";

import { useTranslations } from "next-intl";
import {
  Card,
  Crown,
  EmptyWallet,
  Profile2User,
  ReceiptText,
  Timer1,
  Warning2,
} from "@/components/icons";
import { CardLink } from "@/components/shared/card-link";
import { EmptyLine } from "@/components/shared/empty-state";
import { FactRow } from "@/components/shared/fact-row";
import { SectionCard } from "@/components/shared/section-card";
import { SoonButton } from "@/components/shared/soon-button";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useBillingWords } from "../hooks/use-billing-words";
import { alertsOf, metersOf, renewalTotal, same, seatsInUse } from "../lib/pricing";
import type { BillingAccount, BillingData } from "../lib/types";
import { BillingFrame } from "./billing-frame";
import { DocumentTable } from "./document-table";
import { PlanMeters } from "./plan-meters";

const small = "h-8 rounded-lg px-2.5 text-mini font-medium";

/** B1 Plan, usage, payment and the last documents (Figma 2359:41965). */
export function BillingPage({ data }: { data: BillingData }) {
  const t = useTranslations("Billing");
  return (
    <BillingFrame data={data} title={t("title")}>
      {(account, changePlan) => (
        <div className="flex flex-col gap-3">
          <Numbers account={account} />
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[2fr_1fr]">
            <Plan account={account} changePlan={changePlan} />
            <Payment account={account} />
            <SectionCard
              title={t("documents.title")}
              subtitle={t("documents.last", { count: 4 })}
              action={<CardLink href="/billing/invoices">{t("documents.link")}</CardLink>}
            >
              <DocumentTable
                label={t("documents.title")}
                documents={account.documents.slice(0, 4)}
              />
            </SectionCard>
            <Alerts account={account} />
          </div>
        </div>
      )}
    </BillingFrame>
  );
}

function Numbers({ account: a }: { account: BillingAccount }) {
  const t = useTranslations("Billing");
  const words = useBillingWords();
  const used = seatsInUse(a);
  const left = a.current.seats - used;
  const low = a.balance < a.balanceAlert;
  const minutes = a.usage.find((m) => m.key === "callMinutes")!;
  const share = Math.round((minutes.used / minutes.limit) * 100);
  const renews = words.day(a.period.renewsOn);
  return (
    <ul
      aria-label={t("numbers")}
      className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
    >
      <StatCard
        icon={Crown}
        tone="neutral"
        label={t("kpi.plan")}
        value={t(`plans.${a.current.plan}.name`)}
        note={t("kpi.planNote", { cycle: words.cycle(a.current.cycle), date: renews })}
      />
      <StatCard
        icon={Profile2User}
        tone={left ? "positive" : "warning"}
        label={t("kpi.seats")}
        value={`\u2066${formatNumber(used)} / ${formatNumber(a.current.seats)}\u2069`}
        note={t("kpi.seatsNote", { count: left })}
      />
      <StatCard
        icon={EmptyWallet}
        tone={low ? "warning" : "positive"}
        label={t("kpi.balance")}
        value={words.money(a.balance)}
        note={t(low ? "kpi.balanceLow" : "kpi.balanceOk", { amount: words.money(a.balanceAlert) })}
      />
      <StatCard
        icon={Timer1}
        tone={share < 80 ? "positive" : "warning"}
        label={t("kpi.minutes")}
        value={formatPercent(share)}
        note={t("kpi.minutesNote", {
          used: formatNumber(minutes.used),
          limit: formatNumber(minutes.limit),
        })}
      />
      <StatCard
        icon={ReceiptText}
        tone="neutral"
        label={t("kpi.next")}
        value={words.money(renewalTotal(a.renewal))}
        note={t("kpi.nextNote", { date: renews })}
      />
    </ul>
  );
}

function Plan({ account: a, changePlan }: { account: BillingAccount; changePlan: () => void }) {
  const t = useTranslations("Billing");
  const words = useBillingWords();
  const date = words.day(a.period.renewsOn);
  return (
    <SectionCard
      title={t("plan.title")}
      subtitle={t("plan.subtitle", { date, cycle: words.cycle(a.current.cycle) })}
      action={
        <Button variant="ghost" className={small} onClick={changePlan}>
          {t("changePlan")}
        </Button>
      }
    >
      <div className="flex items-center gap-2 pt-3">
        <p className="font-heading text-h6 text-text-strong">{t(`plans.${a.current.plan}.name`)}</p>
        <Badge variant="positive">{t("plan.active")}</Badge>
      </div>
      <PlanMeters meters={metersOf(a)} />
      {!same(a.current, a.renewal) && (
        <p className="rounded-xl bg-page px-3.5 py-2.5 text-mini text-text-default">
          {t("plan.planned", {
            date,
            plan: t(`plans.${a.renewal.plan}.name`),
            cycle: words.cycle(a.renewal.cycle),
            count: a.renewal.seats,
          })}
        </p>
      )}
    </SectionCard>
  );
}

function Payment({ account: a }: { account: BillingAccount }) {
  const t = useTranslations("Billing.payment");
  const common = useTranslations("Common");
  const words = useBillingWords();
  return (
    <SectionCard
      title={t("title")}
      subtitle={t("subtitle")}
      action={
        <SoonButton variant="ghost" className={small} soonLabel={common("soon")}>
          {t("edit")}
        </SoonButton>
      }
    >
      <dl>
        <FactRow label={t("card")}>{words.card(a.card)}</FactRow>
        <FactRow label={t("backup")}>{a.backupCard ? words.card(a.backupCard) : t("none")}</FactRow>
        <FactRow label={t("email")}>
          <bdi>{a.email}</bdi>
        </FactRow>
        <FactRow label={t("vat")}>
          <bdi>{a.vatNumber}</bdi>
        </FactRow>
      </dl>
    </SectionCard>
  );
}

function Alerts({ account: a }: { account: BillingAccount }) {
  const t = useTranslations("Billing.alerts");
  const words = useBillingWords();
  const alerts = alertsOf(a);
  const values = { amount: words.money(a.balanceAlert), date: words.expiry(a.card) };
  return (
    <SectionCard
      title={t("title")}
      action={
        alerts.length > 0 && <Badge variant="warning">{t("open", { count: alerts.length })}</Badge>
      }
    >
      {alerts.length ? (
        <ul className="flex flex-col gap-2.5">
          {alerts.map((key) => {
            const Icon = key === "card" ? Card : Warning2;
            return (
              <li
                key={key}
                className={cn(
                  "flex gap-2.5 rounded-2xl p-3.5",
                  key === "card" ? "bg-negative-bg text-negative" : "bg-warning-bg text-warning",
                )}
              >
                <Icon className="mt-0.5 size-4 shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <p className="text-body-xxs font-semibold">{t(`${key}.title`, values)}</p>
                  <p className="text-mini">{t(`${key}.body`)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyLine>{t("none")}</EmptyLine>
      )}
    </SectionCard>
  );
}
