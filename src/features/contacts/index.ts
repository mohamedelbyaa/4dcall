// Public entry of the Contacts module (MOD-05). Pages import from "@/features/contacts".
export { ContactPageHeader } from "./components/contact-page-header";
export { ContactProfile } from "./components/contact-profile";
export { ContactsPage } from "./components/contacts-page";
export { ContactProfileSkeleton, ContactsSkeleton } from "./components/contacts-skeleton";
export { getContact, getContacts } from "./services/get-contacts";
export type * from "./lib/types";
