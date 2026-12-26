import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { OrganizationTabs } from "@/features/organization";
import { getQueues, ListPageSkeleton, QueuesPage } from "@/features/voice-telephony";

// 11.9 Queues, under Organization.
export default async function QueuesRoute({ params }: PageProps<"/[locale]/organization/queues">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Queues"),
    getTranslations("Nav"),
    getQueues(),
  ]);

  return (
    <>
      <AppHeader
        section={t("crumb")}
        parent={{ label: nav("organization"), href: "/organization/queues" }}
      />
      <main className="px-6 pt-10 pb-24">
        {/* The filters read the URL, so a prerendered page shows the skeleton first. */}
        <Suspense fallback={<ListPageSkeleton />}>
          <QueuesPage data={data} tabs={<OrganizationTabs active="queues" />} />
        </Suspense>
      </main>
    </>
  );
}
