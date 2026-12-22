import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { ContactCrumbs, ContactProfile, getContact } from "@/features/contacts";

// 7.2 Contact profile.
export default async function ContactRoute({ params }: PageProps<"/[locale]/contacts/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [nav, data] = await Promise.all([getTranslations("Nav"), getContact(id)]);

  return (
    <>
      <AppHeader>
        <ContactCrumbs data={data} />
      </AppHeader>
      {/* Fills the screen like the Chat center: the thread and the sidebar scroll on their own. */}
      <main className="flex min-h-0 flex-1 flex-col ps-4 pe-6 pt-2 pb-2">
        <h1 className="sr-only">{nav("contacts")}</h1>
        <ContactProfile data={data} />
      </main>
    </>
  );
}
