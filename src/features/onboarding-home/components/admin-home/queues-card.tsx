import { useTranslations } from "next-intl";
import { ArrowRight2 } from "@/components/icons";
import { EmptyLine } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { QueueRow } from "../../lib/types";
import { HomeCard } from "./home-card";

/** Live summary per queue (Figma "Queue performance"). Detail lives in Live & Monitor (8.x). */
export function QueuesCard({ queues, className }: { queues: QueueRow[]; className?: string }) {
  const t = useTranslations("Home.queues");
  const num = "text-center tabular-nums text-text-muted";
  return (
    <HomeCard
      bare
      className={className}
      title={t("title")}
      subtitle={t("subtitle")}
      action={
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-mini font-semibold text-text-muted"
        >
          <Link href="/live">
            {t("link")}
            <ArrowRight2 className="size-3.5 rtl:rotate-180" />
          </Link>
        </Button>
      }
    >
      {queues.length === 0 ? (
        <EmptyLine>{t("empty")}</EmptyLine>
      ) : (
        <Table className="text-sm">
          <TableHeader>
            <TableRow className="border-y border-line bg-surface-muted hover:bg-surface-muted">
              <TableHead className="ps-3 font-normal text-text-muted">
                {t("columns.queue")}
              </TableHead>
              <TableHead className={cn(num, "font-normal")}>{t("columns.available")}</TableHead>
              <TableHead className={cn(num, "font-normal")}>{t("columns.waiting")}</TableHead>
              <TableHead className={cn(num, "font-normal")}>{t("columns.avgWait")}</TableHead>
              <TableHead className={cn(num, "font-normal")}>{t("columns.sla")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {queues.map((q) => (
              <TableRow key={q.id} className="h-12 border-line">
                <TableCell className="ps-3 text-text-strong">{q.name}</TableCell>
                <TableCell className={num}>
                  <bdi>
                    {formatNumber(q.available)} / {formatNumber(q.staffed)}
                  </bdi>
                </TableCell>
                <TableCell className={num}>{formatNumber(q.waiting)}</TableCell>
                <TableCell className={num}>
                  {q.avgWaitSec === null ? (
                    <span aria-label={t("noWait")}>—</span>
                  ) : (
                    formatDuration(q.avgWaitSec)
                  )}
                </TableCell>
                <TableCell className={num}>{formatPercent(q.sla)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </HomeCard>
  );
}
