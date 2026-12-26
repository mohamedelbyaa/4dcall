import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { ChannelHub, getChannelHub } from "@/features/channels-identity";

// 11.1 Channel hub.
export default async function ChannelsPage({ params }: PageProps<"/[locale]/channels">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, data] = await Promise.all([getTranslations("Nav"), getChannelHub()]);

  return (
    <>
      <AppHeader section={nav("channels")} />
      <main className="px-6 pt-10 pb-24">
        <ChannelHub data={data} />
      </main>
    </>
  );
}
