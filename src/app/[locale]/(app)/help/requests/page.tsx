import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { AppHeader } from "@/components/layout/app-header";
import { getProfile, getSupportRequests, SupportRequests } from "@/features/onboarding-home";

// My support requests. One opens beside the list: ?request=SR-1048.
export default async function SupportRequestsRoute({
  params,
}: PageProps<"/[locale]/help/requests">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await connection();
  const [t, { profile }, data] = await Promise.all([
    getTranslations("Help"),
    getProfile(),
    getSupportRequests(),
  ]);
  return (
    <>
      <AppHeader parent={{ label: t("title"), href: "/help" }} section={t("myRequests")} />
      <main className="px-6 pt-10 pb-24">
        <SupportRequests data={data} by={profile.personal.displayName} />
      </main>
    </>
  );
}
