import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ChannelsSkeleton } from "@/features/channels-identity";

export default function ChannelsLoading() {
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={nav("channels")} />
      <main className="px-6 pt-5 pb-24">
        <ChannelsSkeleton stats />
      </main>
    </>
  );
}
