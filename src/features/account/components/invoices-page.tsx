"use client";

import { useTranslations } from "next-intl";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { downloadCsv, toCsv } from "@/lib/csv";
import { useBillingWords } from "../hooks/use-billing-words";
import type { BillingAccount, BillingData } from "../lib/types";
import { BillingFrame } from "./billing-frame";
import { DocumentTable } from "./document-table";

/** B3 Every invoice and receipt (Figma 2360:583). */
export function InvoicesPage({ data }: { data: BillingData }) {
  const t = useTranslations("Billing.documents");
  const words = useBillingWords();
  const save = ({ documents }: BillingAccount) => {
    const header = (["document", "type", "period"] as const).map((key) => t(`columns.${key}`));
    downloadCsv(
      "invoices.csv",
      toCsv([
        [...header, t("columns.totalSar"), t("columns.status")],
        ...documents.map((d) => [
          d.id,
          t(`types.${d.type}`),
          words.period(d),
          // A plain number, so a spreadsheet can add it up.
          (d.total / 100).toFixed(2),
          t(`statuses.${d.status}`),
        ]),
      ]),
    );
  };
  return (
    <BillingFrame data={data} title={t("title")}>
      {(account) => (
        <SectionCard
          title={t("all")}
          subtitle={t("allSubtitle")}
          action={
            <Button
              variant="ghost"
              className="h-8 rounded-lg px-2.5 text-mini font-medium"
              onClick={() => save(account)}
            >
              {t("export")}
            </Button>
          }
        >
          <DocumentTable label={t("all")} documents={account.documents} />
        </SectionCard>
      )}
    </BillingFrame>
  );
}
