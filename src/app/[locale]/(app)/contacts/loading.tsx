import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ContactsSkeleton } from "@/features/contacts";

export default function ContactsLoading() {
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={nav("contacts")} />
      <main className="px-6 pt-10 pb-24">
        <ContactsSkeleton />
      </main>
    </>
  );
}
