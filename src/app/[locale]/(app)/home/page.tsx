import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { AdminHome, getAdminHome } from "@/features/onboarding-home";

// 2.1 Admin home. Role-based homes (2.2 Supervisor, 2.3 Agent) come with the
// permissions layer (D-025); until then every user sees the Admin home.
export default async function HomePage({ params }: PageProps<"/[locale]/home">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, shell, data] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Shell"),
    getAdminHome(),
  ]);

  return (
    <>
      <AppHeader section={nav("home")} />
      <main className="px-6 pt-5 pb-24">
        <AdminHome data={data} orgName={shell("orgName")} />
      </main>
    </>
  );
}
