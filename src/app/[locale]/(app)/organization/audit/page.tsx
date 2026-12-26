import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AuditPage, getAuditLog, OrganizationTabs } from "@/features/organization";
import { ListPageSkeleton } from "@/features/voice-telephony";

// 18.5 Audit log.
export default async function AuditRoute({ params }: PageProps<"/[locale]/organization/audit">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Organization.audit"),
    getTranslations("Nav"),
    getAuditLog(),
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
          <AuditPage data={data} tabs={<OrganizationTabs active="audit" />} />
        </Suspense>
      </main>
    </>
  );
}
