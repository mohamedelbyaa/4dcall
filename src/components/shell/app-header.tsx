import { ArrowRight2, MessageQuestion, Notification, SearchNormal1 } from "@/components/icons";
import { useTranslations } from "next-intl";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LocaleSwitch } from "./locale-switch";

export function AppHeader({ section }: { section: string }) {
  const t = useTranslations("Shell");

  return (
    <header className="sticky top-0 z-20 bg-page/80 px-6 backdrop-blur-md">
      <div className="flex h-header items-center gap-4 border-b border-line">
        <nav aria-label={t("breadcrumb")} className="flex min-w-0 items-center gap-2 text-sm">
          <span className="truncate text-text-muted">{t("orgName")}</span>
          <ArrowRight2 className="size-3.5 text-text-subtle rtl:rotate-180" />
          <span className="truncate font-medium text-text-strong">{section}</span>
        </nav>

        <div className="ms-auto flex items-center gap-1.5">
          <label className="relative hidden w-64 md:block">
            <span className="sr-only">{t("search")}</span>
            <SearchNormal1 className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              placeholder={t("search")}
              className="h-9 w-full rounded-xl border border-line bg-surface ps-9 pe-14 text-sm text-text-strong outline-none placeholder:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            <kbd className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 rounded border border-line bg-surface px-1.5 py-0.5 text-[11px] font-medium text-text-muted">
              ⌘ K
            </kbd>
          </label>
          <button
            type="button"
            aria-label={t("help")}
            className="inline-flex size-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text-strong"
          >
            <MessageQuestion className="size-[18px]" />
          </button>
          <button
            type="button"
            aria-label={t("notifications")}
            className="relative inline-flex size-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text-strong"
          >
            <Notification className="size-[18px]" />
            <span className="absolute end-2 top-2 size-1.5 rounded-full bg-[#ef4444] ring-2 ring-page" />
          </button>
          <ThemeToggle />
          <LocaleSwitch />
          <span className="mx-1 h-7 w-px bg-line" />
          <span className="flex size-8 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-accent-text">
            LA
          </span>
        </div>
      </div>
    </header>
  );
}
