import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { AppHeader } from "@/components/layout/app-header";
import { ChatCenter } from "@/features/chat-center";
import { getTickets, ticketSlots } from "@/features/tickets";

export default async function ChatPage({ params }: PageProps<"/[locale]/chat">) {
  // The tickets' SLA clocks need the time of the visit, not of the build.
  await connection();
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, tickets] = await Promise.all([
    getTranslations("Chat"),
    getTranslations("Nav"),
    getTickets(),
  ]);

  return (
    <>
      <AppHeader section={nav("chat")} />
      {/* Figma "4.1–4.3 Chat center 1": no page title block; the three columns fill the screen. */}
      <main className="flex min-h-0 flex-1 flex-col ps-4 pe-6 pt-2 pb-2">
        <h1 className="sr-only">{t("page.title")}</h1>
        <ChatCenter tickets={ticketSlots(tickets)} />
      </main>
    </>
  );
}
