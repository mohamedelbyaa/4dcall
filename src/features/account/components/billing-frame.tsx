"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { SoonButton } from "@/components/shared/soon-button";
import { Button } from "@/components/ui/button";
import { useAccount } from "../lib/store";
import type { BillingAccount, BillingData } from "../lib/types";
import { ChangePlanSheet } from "./change-plan-sheet";

const action = "h-10 rounded-xl px-4 text-sm font-medium";

/** Title and actions of both billing pages. Only the Owner gets past it. */
export function BillingFrame({
  data,
  title,
  children,
}: {
  data: BillingData;
  title: string;
  children: (account: BillingAccount, changePlan: () => void) => ReactNode;
}) {
  const t = useTranslations("Billing");
  if (data.access === "none") {
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  }
  return (
    <Frame data={data} title={title}>
      {children}
    </Frame>
  );
}

function Frame({
  data,
  title,
  children,
}: {
  data: BillingAccount;
  title: string;
  children: (account: BillingAccount, changePlan: () => void) => ReactNode;
}) {
  const t = useTranslations("Billing");
  const common = useTranslations("Common");
  const account = useAccount(data);
  const [open, setOpen] = useState(false);
  const changePlan = () => setOpen(true);
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={title}
        subtitle={t("subtitle", { org: account.orgName })}
        actions={
          <>
            <SoonButton variant="outline" className={action} soonLabel={common("soon")}>
              {t("topUp")}
            </SoonButton>
            <Button className={action} onClick={changePlan}>
              {t("changePlan")}
            </Button>
          </>
        }
      />
      {children(account, changePlan)}
      <ChangePlanSheet account={account} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
