import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { AppHeader } from "@/components/layout/app-header";
import { getProfile, ProfilePage, profileSections } from "@/features/onboarding-home";

// 3.2 My profile: notifications, security, preferences.
export default async function ProfileSectionRoute({
  params,
}: PageProps<"/[locale]/profile/[section]">) {
  const { locale, section: slug } = await params;
  setRequestLocale(locale);
  const section = profileSections.find((s) => s === slug && s !== "personal");
  if (!section) notFound();
  await connection();
  const [t, data] = await Promise.all([getTranslations("Profile"), getProfile()]);
  return (
    <>
      <AppHeader parent={{ label: t("title"), href: "/profile" }} section={t(`tabs.${section}`)} />
      <main className="px-6 pt-10 pb-24">
        <ProfilePage data={data} section={section} />
      </main>
    </>
  );
}
