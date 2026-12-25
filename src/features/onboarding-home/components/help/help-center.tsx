"use client";

import { useTranslations } from "next-intl";
import { parseAsBoolean, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useState, type ReactNode } from "react";
import {
  Call,
  Card,
  DocumentText,
  Home2,
  People,
  SearchZoomOut1,
  Ticket,
  Whatsapp,
  type AppIcon,
} from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { findArticles, helpTopics, topicCount, type Article, type HelpTopic } from "../../lib/help";

const topicIcon: Record<HelpTopic, AppIcon> = {
  start: Home2,
  voice: Call,
  channels: Whatsapp,
  tickets: Ticket,
  team: People,
  billing: Card,
};

/** Help center (Figma H1): search, topics and common questions. */
export function HelpCenter({ children }: { children?: ReactNode }) {
  const t = useTranslations("Help");
  const list = useTranslations("Common.list");
  const [{ q, topic, all }, setQuery] = useQueryStates({
    q: parseAsString.withDefault(""),
    topic: parseAsStringLiteral(helpTopics),
    all: parseAsBoolean.withDefault(false),
  });
  const [typed, setTyped] = useState(q);
  const found = findArticles(q, topic, all, (id) => t(`articles.${id}`));
  const filtered = q !== "" || topic !== null || all;
  const clear = () => {
    setTyped("");
    void setQuery(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <>
            <Button asChild variant="outline" className="h-10 rounded-xl px-4">
              <Link href="/help/requests">{t("myRequests")}</Link>
            </Button>
            <Button asChild className="h-10 rounded-xl px-4">
              <Link href="/help/contact">{t("contact")}</Link>
            </Button>
          </>
        }
      />
      <div className="mx-auto flex w-full max-w-[930px] flex-col gap-6">
        <form
          role="search"
          className="flex gap-2 rounded-3xl bg-surface p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void setQuery({ q: typed.trim() || null });
          }}
        >
          <SearchInput
            label={t("search")}
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
              if (!e.target.value) void setQuery({ q: null });
            }}
            className="h-11"
          />
          <Button type="submit" className="h-11 rounded-xl px-5">
            {t("searchButton")}
          </Button>
        </form>

        <section aria-labelledby="help-topics" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="help-topics" className="text-h9 font-semibold">
              {t("topicsTitle")}
            </h2>
            <button
              type="button"
              onClick={() => {
                setTyped("");
                void setQuery({ q: null, topic: null, all: true });
              }}
              className="rounded-md text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {t("allArticles")}
            </button>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {helpTopics.map((key) => {
              const Icon = topicIcon[key];
              const count = topicCount(key);
              const picked = topic === key;
              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-pressed={picked}
                    disabled={count === 0}
                    onClick={() => void setQuery({ topic: picked ? null : key })}
                    className={cn(
                      "flex h-full w-full flex-col gap-3 rounded-3xl border bg-surface p-5 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed",
                      picked
                        ? "border-accent-text"
                        : "border-transparent enabled:hover:border-line",
                    )}
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-surface-muted text-accent-text">
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="text-micro text-text-muted">
                        {count > 0 ? t("articleCount", { count }) : t("noArticlesYet")}
                      </span>
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="text-sm font-semibold">{t(`topics.${key}.title`)}</span>
                      <span className="text-mini text-text-muted">{t(`topics.${key}.body`)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="help-articles" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="help-articles" className="text-h9 font-semibold">
              {topic ? t(`topics.${topic}.title`) : t(filtered ? "articlesTitle" : "commonTitle")}
            </h2>
            {filtered && (
              <button
                type="button"
                onClick={clear}
                className="rounded-md text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {list("clearFilters")}
              </button>
            )}
          </div>
          <div className="overflow-hidden rounded-3xl bg-surface">
            {found.length > 0 ? (
              <ul className="divide-y divide-line">
                {found.map((article) => (
                  <li key={article.id}>
                    <ArticleRow article={article} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={SearchZoomOut1}
                title={list("noResultsTitle")}
                description={t("noArticles")}
                action={
                  <Button asChild variant="outline" className="rounded-xl">
                    <Link href="/help/contact">{t("contact")}</Link>
                  </Button>
                }
              />
            )}
          </div>
        </section>
        {children}
      </div>
    </div>
  );
}

function ArticleRow({ article }: { article: Article }) {
  const t = useTranslations("Help");
  const common = useTranslations("Common");
  const content = (
    <>
      <DocumentText className="size-4 shrink-0 text-text-muted" />
      <span className="min-w-0 flex-1 text-body-xxs font-medium">
        {t(`articles.${article.id}`)}
      </span>
      {!article.ready && <Badge variant="neutral">{common("soon")}</Badge>}
      <span className="text-micro text-text-muted max-sm:hidden">
        {t(`topics.${article.topic}.short`)} · {t("minutes", { count: article.minutes })}
      </span>
    </>
  );
  const look = "flex items-center gap-3 px-5 py-3.5";
  return article.ready ? (
    <Link
      href={`/help/${article.id}`}
      className={cn(
        look,
        "text-text-strong outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset",
      )}
    >
      {content}
    </Link>
  ) : (
    <div className={cn(look, "text-text-muted")}>{content}</div>
  );
}
