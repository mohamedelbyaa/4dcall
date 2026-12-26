import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { articles, HelpArticle } from "@/features/onboarding-home";

export const generateStaticParams = () =>
  articles.filter((a) => a.ready).map((a) => ({ article: a.id }));

// One help article.
export default async function HelpArticleRoute({ params }: PageProps<"/[locale]/help/[article]">) {
  const { locale, article: slug } = await params;
  setRequestLocale(locale);
  const article = articles.find((a) => a.id === slug);
  if (!article?.ready) notFound();
  const t = await getTranslations("Help");
  return (
    <>
      <AppHeader
        parent={{ label: t("title"), href: "/help" }}
        section={t(`articles.${article.id}`)}
      />
      <main className="px-6 pt-10 pb-24">
        <HelpArticle />
      </main>
    </>
  );
}
