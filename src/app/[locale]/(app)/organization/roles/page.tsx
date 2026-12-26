import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { getRoles, OrganizationTabs, RolesPage } from "@/features/organization";
import { ListPageSkeleton } from "@/features/voice-telephony";

// 18.4 Roles & permissions.
export default async function RolesRoute({ params }: PageProps<"/[locale]/organization/roles">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Organization.roles"),
    getTranslations("Nav"),
    getRoles(),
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
          <RolesPage data={data} tabs={<OrganizationTabs active="roles" />} />
        </Suspense>
      </main>
    </>
  );
}
