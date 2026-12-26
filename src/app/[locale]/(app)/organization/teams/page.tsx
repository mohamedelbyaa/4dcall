import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { getTeams, OrganizationTabs, TeamsPage } from "@/features/organization";
import { ListPageSkeleton } from "@/features/voice-telephony";

// 18.3 Teams.
export default async function TeamsRoute({ params }: PageProps<"/[locale]/organization/teams">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Organization.teams"),
    getTranslations("Nav"),
    getTeams(),
  ]);

  return (
    <>
      <AppHeader
        section={t("crumb")}
        parent={{ label: nav("organization"), href: "/organization" }}
      />
      <main className="px-6 pt-10 pb-24">
        {/* Filters read the URL, so a prerendered page shows the skeleton first. */}
        <Suspense fallback={<ListPageSkeleton />}>
          <TeamsPage data={data} tabs={<OrganizationTabs active="teams" />} />
        </Suspense>
      </main>
    </>
  );
}
