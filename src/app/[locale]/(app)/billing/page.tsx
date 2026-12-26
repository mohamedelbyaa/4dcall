import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { BillingPage, getBilling } from "@/features/account";

// B1 Billing and usage. Owner only.
export default async function BillingRoute({ params }: PageProps<"/[locale]/billing">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, data] = await Promise.all([getTranslations("Nav"), getBilling()]);

  return (
    <>
      <AppHeader section={nav("billing")} />
      <main className="px-6 pt-10 pb-24">
        <BillingPage data={data} />
      </main>
    </>
  );
}
