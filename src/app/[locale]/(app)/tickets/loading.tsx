import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { TicketsSkeleton } from "@/features/tickets";

export default function TicketsLoading() {
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={nav("tickets")} />
      <main className="px-6 pt-10 pb-24">
        <TicketsSkeleton />
      </main>
    </>
  );
}
