import { redirect } from "@/i18n/navigation";

// The Organization profile is not built yet, so the section opens on its first ready page.
export default async function OrganizationRoute({ params }: PageProps<"/[locale]/organization">) {
  const { locale } = await params;
  redirect({ href: "/organization/queues", locale });
}
