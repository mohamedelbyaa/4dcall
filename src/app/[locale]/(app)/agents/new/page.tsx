import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { AddAgentPage, getAgents } from "@/features/supervisor-quality";

// 17.2 Add agent.
export default async function AddAgentRoute({ params }: PageProps<"/[locale]/agents/new">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Agents.add"),
    getTranslations("Nav"),
    getAgents(),
  ]);

  return (
    <>
      <AppHeader section={t("title")} parent={{ label: nav("agents"), href: "/agents" }} />
      <main className="px-6 pt-10 pb-24">
        <AddAgentPage data={data} />
      </main>
    </>
  );
}
