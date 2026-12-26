import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { ContactsPage, ContactsSkeleton, getContacts } from "@/features/contacts";

// 7.1 Contacts, with the Blocked tab.
export default async function ContactsRoute({ params }: PageProps<"/[locale]/contacts">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, data] = await Promise.all([getTranslations("Nav"), getContacts()]);

  return (
    <>
      <AppHeader section={nav("contacts")} />
      <main className="px-6 pt-10 pb-24">
        {/* The filters read the URL, so a prerendered page shows the skeleton first. */}
        <Suspense fallback={<ContactsSkeleton />}>
          <ContactsPage data={data} />
        </Suspense>
      </main>
    </>
  );
}
