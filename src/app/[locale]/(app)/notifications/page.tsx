import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { NotificationsPage } from "@/features/onboarding-home";

// 3.1 Notifications.
export default async function NotificationsRoute({ params }: PageProps<"/[locale]/notifications">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Notifications");
  return (
    <>
      <AppHeader section={t("title")} />
      <main className="px-6 pt-10 pb-24">
        <NotificationsPage />
      </main>
    </>
  );
}
