import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { cn } from "@/lib/utils";
import type { LinkedAccount } from "../../lib/types";

/** The account that was found: linked (green), or already on another contact (red). */
export function AccountResult({
  account,
  takenBy,
}: {
  account: LinkedAccount;
  takenBy: string | null;
}) {
  const t = useTranslations("Channels.link");
  return (
    <div role={takenBy ? "alert" : "status"} className="flex flex-col gap-1.5">
      <div
        className={cn(
          "flex min-h-[60px] items-center gap-3 rounded-2xl border px-3 py-2.5",
          takenBy ? "border-negative-line bg-negative-bg" : "border-positive-line bg-positive-bg",
        )}
      >
        <InitialsAvatar initials={account.initials} size="sm" className="text-text-strong" />
        <p className="flex min-w-0 flex-1 items-baseline gap-1.5">
          <bdi className="truncate text-sm font-medium text-text-strong">{account.name}</bdi>
          <bdi className="truncate text-mini text-text-muted">{account.handle}</bdi>
        </p>
        <Badge variant={takenBy ? "negative" : "positive"}>
          {t(takenBy ? "failed" : "linked")}
        </Badge>
      </div>
      {takenBy && (
        <p className="text-micro text-negative">
          {t.rich("taken", { name: takenBy, bdi: (chunks) => <bdi>{chunks}</bdi> })}
        </p>
      )}
    </div>
  );
}
