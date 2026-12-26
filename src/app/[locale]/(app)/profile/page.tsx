import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { AppHeader } from "@/components/layout/app-header";
import { getProfile, ProfilePage } from "@/features/onboarding-home";

// 3.2 My profile: personal details.
export default async function ProfileRoute({ params }: PageProps<"/[locale]/profile">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await connection();
  const [t, data] = await Promise.all([getTranslations("Profile"), getProfile()]);
  return (
    <>
      <AppHeader section={t("title")} />
      <main className="px-6 pt-10 pb-24">
        <ProfilePage data={data} section="personal" />
      </main>
    </>
  );
}
