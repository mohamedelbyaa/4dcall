import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { AddChannel, getChannelHub } from "@/features/channels-identity";

// 11.4 Add a channel.
export default async function AddChannelPage({ params }: PageProps<"/[locale]/channels/add">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Channels"),
    getTranslations("Nav"),
    getChannelHub(),
  ]);

  return (
    <>
      <AppHeader section={t("add.title")} parent={{ label: nav("channels"), href: "/channels" }} />
      <main className="px-6 pt-10 pb-24">
        <AddChannel data={data} />
      </main>
    </>
  );
}
