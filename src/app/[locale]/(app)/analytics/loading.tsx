import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ListPageSkeleton } from "@/features/voice-telephony";

export default function AnalyticsLoading() {
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={nav("analytics")} />
      <main className="px-6 pt-10 pb-24">
        <ListPageSkeleton />
      </main>
    </>
  );
}
