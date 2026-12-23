import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { ContactPageHeader, ContactProfile, getContact } from "@/features/contacts";
import { getTickets, ticketSlots } from "@/features/tickets";

// 7.2 Contact profile.
export default async function ContactRoute({ params }: PageProps<"/[locale]/contacts/[id]">) {
  // The tickets' SLA clocks need the time of the visit, not of the build.
  await connection();
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [nav, data, tickets] = await Promise.all([
    getTranslations("Nav"),
    getContact(id),
    getTickets(),
  ]);

  return (
    <>
      <ContactPageHeader data={data} />
      {/* Fills the screen like the Chat center: the thread and the sidebar scroll on their own. */}
      <main className="flex min-h-0 flex-1 flex-col ps-4 pe-6 pt-2 pb-2">
        <h1 className="sr-only">{nav("contacts")}</h1>
        <ContactProfile data={data} tickets={ticketSlots(tickets)} />
      </main>
    </>
  );
}
