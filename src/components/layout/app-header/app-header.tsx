import { ArrowRight2, MessageQuestion, Notification } from "@/components/icons";
import { useTranslations } from "next-intl";
import { SearchInput } from "@/components/shared/search-input";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { LocaleSwitch } from "./locale-switch";

export function AppHeader({ section }: { section: string }) {
  const t = useTranslations("Shell");

  return (
    <header className="sticky top-0 z-20 bg-page/80 px-6 backdrop-blur-md">
      <div className="flex h-header items-center gap-4">
        <nav aria-label={t("breadcrumb")} className="flex min-w-0 items-center gap-2 text-sm">
          <span className="truncate text-text-muted">{t("orgName")}</span>
          <ArrowRight2 className="size-3.5 text-text-subtle rtl:rotate-180" />
          <span className="truncate font-medium text-text-strong">{section}</span>
        </nav>

        <div className="ms-auto flex items-center gap-1.5">
          <SearchInput
            label={t("search")}
            containerClassName="hidden w-64 md:block"
            className="h-9 bg-surface pe-14 placeholder:text-text-strong"
            end={
              <kbd className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 rounded border border-line bg-surface px-1.5 py-0.5 text-[11px] font-medium text-text-muted">
                ⌘ K
              </kbd>
            }
          />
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
            <span className="absolute end-2 top-2 size-1.5 rounded-full bg-negative-line ring-2 ring-page" />
          </button>
          <ThemeToggle />
          <LocaleSwitch />
          <span className="mx-1 h-7 w-px bg-line" />
          <InitialsAvatar initials="LA" size="sm" className="text-accent-text" />
        </div>
      </div>
    </header>
  );
}
