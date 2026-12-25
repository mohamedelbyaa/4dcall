"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Dislike, Lamp, Like1 } from "@/components/icons";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const steps = ["choose", "assign", "test"] as const;
const before = ["role", "papers", "team"] as const;
const related = [
  "port-number",
  "forward-calls",
  "business-hours-flow",
  "agents-available",
] as const;
const updated = "2026-12-02T09:00:00Z";

/** "Connect your first phone number", the one article with a text so far (Figma H2). */
export function HelpArticle() {
  const t = useTranslations("Help");
  const a = useTranslations("Help.firstNumber");
  const common = useTranslations("Common");
  const locale = useLocale();
  const [helpful, setHelpful] = useState<boolean | null>(null);
  const card = "rounded-3xl bg-surface p-5";
  const link =
    "rounded-md text-mini outline-none hover:text-text-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring/50";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("articles.first-number")}
        subtitle={`${t("updated", { date: formatDate(updated, locale, "Asia/Riyadh") })} · ${t("minutes", { count: 4 })}`}
        actions={
          <>
            <Button asChild variant="outline" className="h-10 rounded-xl px-4 max-sm:hidden">
              <Link href="/help">{t("back")}</Link>
            </Button>
            <Button asChild className="h-10 rounded-xl px-4">
              <Link href="/help/contact">{t("contact")}</Link>
            </Button>
          </>
        }
      />
      <div className="grid items-start gap-3 lg:grid-cols-[200px_minmax(0,1fr)_240px]">
        <nav aria-label={t("onThisPage")} className={cn(card, "max-lg:hidden lg:sticky lg:top-5")}>
          <p className="pb-3 text-body-xxs font-semibold">{t("onThisPage")}</p>
          <ul className="flex flex-col gap-2.5 text-text-muted">
            <li>
              <a href="#before" className={link}>
                {a("beforeTitle")}
              </a>
            </li>
            {steps.map((step) => (
              <li key={step}>
                <a href={`#${step}`} className={link}>
                  {a(`steps.${step}.title`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className={cn(card, "flex flex-col gap-6 sm:p-7")}>
          <div className="flex gap-2">
            <Badge variant="neutral">{t("topics.voice.title")}</Badge>
            <Badge variant="neutral">{t("admins")}</Badge>
          </div>
          <p className="text-sm leading-relaxed text-text-default">{a("intro")}</p>
          <section id="before" className="flex scroll-mt-20 flex-col gap-2.5">
            <h2 className="text-h9 font-semibold">{a("beforeTitle")}</h2>
            <ul className="flex list-disc flex-col gap-1.5 ps-5 text-sm leading-relaxed text-text-default">
              {before.map((key) => (
                <li key={key}>{a(`before.${key}`)}</li>
              ))}
            </ul>
          </section>
          {steps.map((step, i) => (
            <section key={step} id={step} className="flex scroll-mt-20 gap-3.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-mini font-semibold text-accent-text">
                {formatNumber(i + 1)}
              </span>
              <div className="flex flex-col gap-1.5">
                <h2 className="text-h9 font-semibold">{a(`steps.${step}.title`)}</h2>
                <p className="text-sm leading-relaxed text-text-default">
                  {a(`steps.${step}.body`)}
                </p>
              </div>
            </section>
          ))}
          <p className="flex gap-3 rounded-2xl border border-warning-line bg-warning-bg p-4 text-sm text-warning">
            <Lamp className="mt-0.5 size-4 shrink-0" />
            {a("tip")}
          </p>
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <p className="flex-1 text-body-xxs" aria-live="polite">
              {helpful === null ? t("helpful") : t("thanks")}
            </p>
            {[true, false].map((answer) => {
              const Icon = answer ? Like1 : Dislike;
              return (
                <Button
                  key={String(answer)}
                  variant="outline"
                  className="h-9 rounded-xl px-4"
                  aria-pressed={helpful === answer}
                  onClick={() => setHelpful(answer)}
                >
                  <Icon />
                  {t(answer ? "yes" : "no")}
                </Button>
              );
            })}
          </div>
        </article>

        <aside className="flex flex-col gap-3">
          <section className={card}>
            <h2 className="pb-3 text-body-xxs font-semibold">{t("related")}</h2>
            <ul className="flex flex-col gap-2.5 text-mini text-text-muted">
              {related.map((id) => (
                <li key={id}>
                  {t(`articles.${id}`)}{" "}
                  <span className="text-micro text-text-subtle">({common("soon")})</span>
                </li>
              ))}
            </ul>
          </section>
          <section className={cn(card, "flex flex-col gap-3")}>
            <div className="flex flex-col gap-1">
              <h2 className="text-body-xxs font-semibold">{t("stuck")}</h2>
              <p className="text-mini text-text-muted">{t("stuckBody")}</p>
            </div>
            <Button asChild variant="outline" className="h-9 rounded-xl">
              <Link href="/help/contact">{t("contact")}</Link>
            </Button>
          </section>
        </aside>
      </div>
    </div>
  );
}
