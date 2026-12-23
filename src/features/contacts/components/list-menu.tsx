"use client";

import { useTranslations } from "next-intl";
import { More } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatNumber } from "@/lib/format";

/** "…" at the end of the contacts filter bar (Figma 2563:159180): the way to the blocked contacts. */
export function ListMenu({ blocked, onBlocked }: { blocked: number; onBlocked: () => void }) {
  const t = useTranslations("Contacts.list");
  const dir = useDirection();
  return (
    <DropdownMenu dir={dir}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="quiet"
          size="icon"
          aria-label={t("more")}
          className="size-10 rounded-xl text-text-strong"
        >
          <More className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 rounded-xl p-1.5">
        <DropdownMenuItem className="rounded-lg px-2.5 py-2" onSelect={onBlocked}>
          {t("openBlocked", { count: formatNumber(blocked) })}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
