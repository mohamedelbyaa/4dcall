import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { AppHeader } from "@/components/shell/app-header";
import { ChatCenter } from "@/features/chat-center/chat-center";

export default function ChatPage({ params }: PageProps<"/[locale]/chat">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("Chat");
  const nav = useTranslations("Nav");

  return (
    <>
      <AppHeader section={nav("chat")} />
      {/* Figma "4.1–4.3 Chat center 1": no page title block; the three columns fill the screen. */}
      <main className="flex min-h-0 flex-1 flex-col pt-3 pe-6 pb-3 ps-4">
        <h1 className="sr-only">{t("page.title")}</h1>
        <ChatCenter />
      </main>
    </>
  );
}
