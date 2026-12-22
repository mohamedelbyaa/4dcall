import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { ContactProfileSkeleton } from "@/features/contacts";

export default function ContactLoading() {
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={nav("contacts")} />
      <main className="flex min-h-0 flex-1 flex-col ps-4 pe-6 pt-2 pb-2">
        <ContactProfileSkeleton />
      </main>
    </>
  );
}
