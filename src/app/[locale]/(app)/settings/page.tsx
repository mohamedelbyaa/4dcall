import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { getSettings, SettingsPage } from "@/features/settings";

// 14.1 Settings overview.
export default async function SettingsRoute({ params }: PageProps<"/[locale]/settings">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, data] = await Promise.all([getTranslations("Nav"), getSettings()]);

  return (
    <>
      <AppHeader section={nav("settings")} />
      <main className="px-6 pt-10 pb-24">
        <SettingsPage data={data} section="overview" />
      </main>
    </>
  );
}
