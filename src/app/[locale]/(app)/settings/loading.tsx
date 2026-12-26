import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ListPageSkeleton } from "@/features/voice-telephony";

export default function SettingsLoading() {
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={nav("settings")} />
      <main className="px-6 pt-10 pb-24">
        <ListPageSkeleton />
      </main>
    </>
  );
}
