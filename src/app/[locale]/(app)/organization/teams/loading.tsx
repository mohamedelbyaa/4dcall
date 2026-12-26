import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ListPageSkeleton } from "@/features/voice-telephony";

export default function TeamsLoading() {
  const t = useTranslations("Organization.teams");
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader
        section={t("crumb")}
        parent={{ label: nav("organization"), href: "/organization" }}
      />
      <main className="px-6 pt-10 pb-24">
        <ListPageSkeleton />
      </main>
    </>
  );
}
