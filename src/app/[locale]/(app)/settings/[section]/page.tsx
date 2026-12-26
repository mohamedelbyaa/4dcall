import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { settingsSections } from "@/features/organization";
import { getSettings, SettingsPage } from "@/features/settings";

export const generateStaticParams = () => settingsSections.map((section) => ({ section }));

// 14.2 – 14.11, one page per section.
export default async function SettingsSectionRoute({
  params,
}: PageProps<"/[locale]/settings/[section]">) {
  const { locale, section: slug } = await params;
  setRequestLocale(locale);
  const section = settingsSections.find((s) => s === slug);
  if (!section) notFound();
  const [nav, t, data] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Settings"),
    getSettings(),
  ]);

  return (
    <>
      <AppHeader
        parent={{ label: nav("settings"), href: "/settings" }}
        section={t(`sections.${section}.title`)}
      />
      <main className="px-6 pt-10 pb-24">
        <SettingsPage key={section} data={data} section={section} />
      </main>
    </>
  );
}
