import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { getBilling, InvoicesPage } from "@/features/account";

// B3 Invoices and receipts. Owner only.
export default async function InvoicesRoute({ params }: PageProps<"/[locale]/billing/invoices">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, t, data] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Billing"),
    getBilling(),
  ]);

  return (
    <>
      <AppHeader
        section={t("documents.title")}
        parent={{ label: nav("billing"), href: "/billing" }}
      />
      <main className="px-6 pt-10 pb-24">
        <InvoicesPage data={data} />
      </main>
    </>
  );
}
