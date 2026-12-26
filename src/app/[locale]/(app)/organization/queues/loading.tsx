import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ListPageSkeleton } from "@/features/voice-telephony";

export default function QueuesLoading() {
  const t = useTranslations("Queues");
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader
        section={t("crumb")}
        parent={{ label: nav("organization"), href: "/organization/queues" }}
      />
      <main className="px-6 pt-10 pb-24">
        <ListPageSkeleton />
      </main>
    </>
  );
}
