"use client";

import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { useTicket } from "../hooks/use-ticket";
import { useTicketListHref } from "../hooks/use-tickets";
import type { TicketDetailData } from "../lib/types";

/** App header of one ticket. "Tickets" opens the list as the user left it. No data = loading. */
export function TicketPageHeader({ data }: { data?: TicketDetailData }) {
  const t = useTranslations("Tickets");
  const href = useTicketListHref();
  return <AppHeader parent={{ label: t("title"), href }} section={useTicket(data)?.id} />;
}
