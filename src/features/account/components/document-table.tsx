import { useTranslations } from "next-intl";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { useBillingWords } from "../hooks/use-billing-words";
import type { BillingDocument, DocumentStatus } from "../lib/types";

const tone = {
  due: "warning",
  paid: "positive",
  failed: "negative",
  refunded: "neutral",
} as const satisfies Record<DocumentStatus, string>;

export function DocumentTable({
  label,
  documents,
}: {
  label: string;
  documents: BillingDocument[];
}) {
  const t = useTranslations("Billing.documents");
  const words = useBillingWords();
  return (
    <DataTable
      label={label}
      rows={documents}
      rowKey={(d) => d.id}
      columns={[
        {
          key: "document",
          header: t("columns.document"),
          className: "whitespace-nowrap",
          cell: (d) => <bdi className="font-medium">{d.id}</bdi>,
        },
        {
          key: "type",
          header: t("columns.type"),
          className: "whitespace-nowrap",
          cell: (d) => t(`types.${d.type}`),
        },
        {
          key: "period",
          header: t("columns.period"),
          className: "whitespace-nowrap",
          cell: (d) => words.period(d),
        },
        {
          key: "total",
          header: t("columns.total"),
          className: "text-end whitespace-nowrap tabular-nums",
          cell: (d) => <bdi>{words.money(d.total)}</bdi>,
        },
        {
          key: "status",
          header: t("columns.status"),
          className: "ps-6",
          cell: (d) => <Badge variant={tone[d.status]}>{t(`statuses.${d.status}`)}</Badge>,
        },
      ]}
    />
  );
}
