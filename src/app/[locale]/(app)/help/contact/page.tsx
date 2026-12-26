import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { ContactSupport, getProfile, getSupportNumbers } from "@/features/onboarding-home";

// Contact 4DCall support.
export default async function ContactSupportRoute({ params }: PageProps<"/[locale]/help/contact">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, { profile }, numbers] = await Promise.all([
    getTranslations("Help"),
    getProfile(),
    getSupportNumbers(),
  ]);
  return (
    <>
      <AppHeader parent={{ label: t("title"), href: "/help" }} section={t("contact")} />
      <main className="px-6 pt-10 pb-24">
        <ContactSupport
          by={profile.personal.displayName}
          email={profile.personal.email}
          numbers={numbers}
        />
      </main>
    </>
  );
}
