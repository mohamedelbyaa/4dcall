import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ListPageSkeleton } from "@/features/voice-telephony";

export default function NumbersLoading() {
  const t = useTranslations("Numbers");
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={t("crumb")} parent={{ label: nav("channels"), href: "/channels" }} />
      <main className="px-6 pt-10 pb-24">
        <ListPageSkeleton />
      </main>
    </>
  );
}
