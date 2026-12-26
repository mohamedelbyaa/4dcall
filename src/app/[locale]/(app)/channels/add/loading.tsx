import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ChannelsSkeleton } from "@/features/channels-identity";

export default function AddChannelLoading() {
  const t = useTranslations("Channels");
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={t("add.title")} parent={{ label: nav("channels"), href: "/channels" }} />
      <main className="px-6 pt-10 pb-24">
        <ChannelsSkeleton />
      </main>
    </>
  );
}
