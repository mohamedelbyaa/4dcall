import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ChannelsSkeleton } from "@/features/channels-identity";

export default function AddChannelLoading() {
  const t = useTranslations("Channels");
  return (
    <>
      <AppHeader section={t("add.breadcrumb")} />
      <main className="px-6 pt-5 pb-24">
        <ChannelsSkeleton />
      </main>
    </>
  );
}
