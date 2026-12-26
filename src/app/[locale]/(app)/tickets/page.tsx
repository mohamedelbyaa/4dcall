import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { getRequesters, getTickets, TicketsPage, TicketsSkeleton } from "@/features/tickets";

// 6.1 Tickets.
export default async function TicketsRoute({ params }: PageProps<"/[locale]/tickets">) {
  // The SLA clocks need the time of the visit, not of the build.
  await connection();
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, data, requesters] = await Promise.all([
    getTranslations("Nav"),
    getTickets(),
    getRequesters(),
  ]);

  return (
    <>
      <AppHeader section={nav("tickets")} />
      <main className="px-6 pt-10 pb-24">
        <Suspense fallback={<TicketsSkeleton />}>
          <TicketsPage data={data} requesters={requesters} />
        </Suspense>
      </main>
    </>
  );
}
