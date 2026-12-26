import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { getHome, Home } from "@/features/onboarding-home";

// 2.1 Admin, 2.2 Supervisor and 2.3 Agent home (D-025). In development, ?as=supervisor and
// ?as=agent show the other roles' pages.
export default async function HomePage({ params, searchParams }: PageProps<"/[locale]/home">) {
  const [{ locale }, { as }] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const [nav, shell, data] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Shell"),
    getHome(as),
  ]);

  return (
    <>
      <AppHeader section={nav("home")} />
      <main className="px-6 pt-10 pb-24">
        <Home data={data} orgName={shell("orgName")} />
      </main>
    </>
  );
}
