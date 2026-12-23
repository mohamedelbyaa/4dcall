import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { getTicket, TicketDetail, TicketPageHeader } from "@/features/tickets";

// 6.2 Ticket detail.
export default async function TicketRoute({ params }: PageProps<"/[locale]/tickets/[id]">) {
  // The SLA clocks need the time of the visit, not of the build.
  await connection();
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [nav, data] = await Promise.all([getTranslations("Nav"), getTicket(id)]);

  return (
    <>
      <TicketPageHeader data={data} />
      {/* Fills the screen like the Chat center: the thread and the sidebar scroll on their own. */}
      <main className="flex min-h-0 flex-1 flex-col ps-4 pe-6 pt-2 pb-2">
        <h1 className="sr-only">{nav("tickets")}</h1>
        <TicketDetail data={data} />
      </main>
    </>
  );
}
