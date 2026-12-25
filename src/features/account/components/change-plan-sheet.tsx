"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Add, CloseCircle, Minus } from "@/components/icons";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogError } from "@/components/shared/dialog-parts";
import { RadioCards } from "@/components/shared/radio-cards";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatNumber } from "@/lib/format";
import { useBillingWords } from "../hooks/use-billing-words";
import { quote, seatPrice, seatsInUse } from "../lib/pricing";
import { cycles, planIds, type BillingAccount, type PlanChoice } from "../lib/types";
import { changePlan } from "../services/billing";

/** B4 Another plan, cycle or number of seats, with the price before paying (Figma 2359:263138). */
export function ChangePlanSheet({
  account,
  open,
  onClose,
}: {
  account: BillingAccount;
  open: boolean;
  onClose: () => void;
}) {
  const common = useTranslations("Common");
  const locale = useLocale();
  const [busy, setBusy] = useState(false);
  return (
    <Sheet open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <SheetContent
        side={locale === "ar" ? "left" : "right"}
        showCloseButton={false}
        // The sheet is on the end side in both directions: "left" and "right" only pick the animation.
        className="inset-y-3 start-auto end-3 h-auto w-[calc(100%-1.5rem)] gap-0 overflow-hidden rounded-3xl border border-line bg-surface sm:max-w-[440px]"
      >
        <Choices account={account} busy={busy} setBusy={setBusy} onClose={onClose} />
        <SheetClose
          aria-label={common("close")}
          disabled={busy}
          className="absolute end-4 top-4 rounded-lg p-1 text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <CloseCircle className="size-[18px]" />
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}

function Choices({
  account,
  busy,
  setBusy,
  onClose,
}: {
  account: BillingAccount;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Billing.change");
  const plans = useTranslations("Billing.plans");
  const cycleText = useTranslations("Billing.cycles");
  const common = useTranslations("Common");
  const words = useBillingWords();
  // Starts from what is already planned for the renewal.
  const [next, setNext] = useState<PlanChoice>(account.renewal);
  const [failed, setFailed] = useState(false);
  const used = seatsInUse(account);
  const price = quote(account, next);
  const change = (patch: Partial<PlanChoice>) => setNext((n) => ({ ...n, ...patch }));
  const date = words.day(account.period.renewsOn);

  const confirm = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await changePlan(account, next);
    } catch {
      setBusy(false);
      return setFailed(true);
    }
    setBusy(false);
    onClose();
    toast.custom(() => (
      <ActionToast
        title={t(price.later ? "doneLater" : "done", { date })}
        body={price.charge ? t("paid", { amount: words.money(price.charge) }) : undefined}
      />
    ));
  };

  const line = {
    days: account.period.daysLeft,
    of: account.period.days,
    count: price.addedSeats,
    plan: plans(`${price.today.plan}.name`),
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
        <div className="flex flex-col gap-1 pe-8">
          <SheetTitle className="text-h8 leading-snug">{t("title")}</SheetTitle>
          <SheetDescription className="text-mini">
            {t("subtitle", { card: words.card(account.card) })}
          </SheetDescription>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-mini font-medium">{t("plan")}</p>
          <RadioCards
            label={t("plan")}
            value={next.plan}
            onChange={(plan) => change({ plan })}
            options={planIds.map((plan) => ({
              value: plan,
              title: t(plan === account.current.plan ? "planPriceCurrent" : "planPrice", {
                plan: plans(`${plan}.name`),
                price: words.money(seatPrice[plan]),
              }),
              description: plans(`${plan}.about`),
            }))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-mini font-medium">{t("cycle")}</p>
          <RadioCards
            label={t("cycle")}
            value={next.cycle}
            onChange={(cycle) => change({ cycle })}
            options={cycles.map((cycle) => ({
              value: cycle,
              title: cycle === "annual" ? cycleText("annual.save") : cycleText("monthly.title"),
              description: cycleText(`${cycle}.about`),
            }))}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <p className="text-mini font-medium">{t("seats")}</p>
            <p className="text-micro text-text-muted">{t("seatsNote", { count: used })}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label={t("fewer")}
              // People who have a seat keep it: deactivate them first.
              disabled={next.seats <= used}
              onClick={() => change({ seats: next.seats - 1 })}
            >
              <Minus className="size-4" />
            </Button>
            <output
              aria-label={t("seats")}
              className="min-w-10 text-center font-heading text-h5 font-semibold tabular-nums"
            >
              {formatNumber(next.seats)}
            </output>
            <Button
              variant="outline"
              size="icon"
              aria-label={t("more")}
              onClick={() => change({ seats: next.seats + 1 })}
            >
              <Add className="size-4" />
            </Button>
          </div>
        </div>
        <dl aria-live="polite" className="flex flex-col gap-2.5 rounded-2xl bg-page p-4 text-mini">
          {price.charge > 0 && (
            <>
              <Line
                label={t(
                  price.today.plan !== account.current.plan ? "lines.plan" : "lines.seats",
                  line,
                )}
              >
                {words.money(price.net)}
              </Line>
              <Line label={t("lines.vat")}>{words.money(price.vat)}</Line>
            </>
          )}
          <Line strong label={t("lines.today")}>
            {words.money(price.charge)}
          </Line>
          <Line strong label={t("lines.renewal", { date, count: next.seats })}>
            {words.money(price.renewal)}
          </Line>
        </dl>
        <p className="text-micro text-text-muted">{t("note")}</p>
        {failed && <DialogError>{common("failed")}</DialogError>}
      </div>
      <div className="flex flex-wrap justify-end gap-2 border-t border-line p-5">
        <Button
          variant="outline"
          className="h-10 rounded-xl px-4"
          disabled={busy}
          onClick={onClose}
        >
          {common("cancel")}
        </Button>
        <Button
          className="h-10 rounded-xl px-4"
          disabled={busy || !price.changed}
          onClick={() => void confirm()}
        >
          {busy
            ? common("saving")
            : price.charge
              ? t("pay", { amount: words.money(price.charge) })
              : t("confirm")}
        </Button>
      </div>
    </>
  );
}

function Line({ label, strong, children }: { label: string; strong?: boolean; children: string }) {
  return (
    <div
      className={
        strong
          ? "flex justify-between gap-4 font-medium text-text-strong"
          : "flex justify-between gap-4 text-text-muted"
      }
    >
      <dt>{label}</dt>
      <dd className="shrink-0 tabular-nums">
        <bdi>{children}</bdi>
      </dd>
    </div>
  );
}
