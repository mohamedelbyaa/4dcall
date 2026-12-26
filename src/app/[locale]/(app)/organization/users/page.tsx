import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { getPeople, OrganizationTabs, UsersPage } from "@/features/organization";
import { ListPageSkeleton } from "@/features/voice-telephony";

// 18.2 Users.
export default async function UsersRoute({ params }: PageProps<"/[locale]/organization/users">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Organization.users"),
    getTranslations("Nav"),
    getPeople(),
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
          <UsersPage data={data} tabs={<OrganizationTabs active="users" />} />
        </Suspense>
      </main>
    </>
  );
}
