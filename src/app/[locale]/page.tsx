import { redirect } from "@/i18n/navigation";

// The app opens on Home (MOD-12, D-025: the landing page will depend on the role).
export default async function RootPage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  redirect({ href: "/home", locale });
}
