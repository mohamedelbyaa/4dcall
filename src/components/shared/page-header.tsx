import type { ReactNode } from "react";

/** Page title, one line under it, and the page's actions (Figma "title"). */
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
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-[3px]">
        <h1 className="truncate text-h2 leading-tight font-normal">{title}</h1>
        <p className="text-mini text-text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
