import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { getOrgProfile, OrganizationTabs, OrgProfilePage } from "@/features/organization";
import { ListPageSkeleton } from "@/features/voice-telephony";

// 18.1 Organization profile.
export default async function OrgProfileRoute({
  params,
}: PageProps<"/[locale]/organization/profile">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Organization.profile"),
    getTranslations("Nav"),
    getOrgProfile(),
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
          <OrgProfilePage data={data} tabs={<OrganizationTabs active="profile" />} />
        </Suspense>
      </main>
    </>
  );
}
