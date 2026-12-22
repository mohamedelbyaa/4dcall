import { ContactPageHeader, ContactProfileSkeleton } from "@/features/contacts";

export default function ContactLoading() {
  return (
    <>
      <ContactPageHeader />
      <main className="flex min-h-0 flex-1 flex-col ps-4 pe-6 pt-2 pb-2">
        <ContactProfileSkeleton />
      </main>
    </>
  );
}
