import { redirect } from "@/i18n/navigation";

// The section opens on its first tab.
export default async function OrganizationRoute({ params }: PageProps<"/[locale]/organization">) {
  const { locale } = await params;
  redirect({ href: "/organization/profile", locale });
}
