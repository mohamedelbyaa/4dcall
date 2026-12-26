import type { ReactNode } from "react";

/**
 * Page title, one line under it, and the page's actions (Figma "title").
 *
 * Pages stack their parts with gap-5 (20). The margin here makes it 32 above the content, and with
 * the one on PageTabs 40 above the tabs (Figma 2636:52504).
 * The title keeps room under it, or its truncation cuts the dots of ي.
 */
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-[3px]">
        <h1 className="-mb-2.5 truncate pb-2.5 text-h2 leading-tight font-normal sm:text-h1">
          {title}
        </h1>
        <p className="text-mini text-text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
