import { ArrowLeft, ArrowRight2, MessageQuestion, Notification } from "@/components/icons";
import { useTranslations } from "next-intl";
import { SearchInput } from "@/components/shared/search-input";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { LocaleSwitch } from "./locale-switch";

export function AppHeader({
  section,
  parent,
}: {
  /** Name of the page. Missing while it loads. */
  section?: string;
  /** For a page inside another one: the page that the back button and the breadcrumb open. */
  parent?: { label: string; href: string };
}) {
  const t = useTranslations("Shell");
  const separator = <ArrowRight2 className="size-3.5 shrink-0 text-text-subtle rtl:rotate-180" />;

  return (
    <header className="sticky top-0 z-20 bg-page/80 px-6 backdrop-blur-md">
      <div className="flex h-header items-center gap-4">
        <nav aria-label={t("breadcrumb")} className="flex min-w-0 items-center gap-2 text-sm">
          {parent && (
            <Button asChild variant="quiet" size="icon" className="-ms-2 shrink-0">
              <Link href={parent.href} aria-label={t("backTo", { page: parent.label })}>
                <ArrowLeft className="size-[18px] rtl:rotate-180" />
              </Link>
            </Button>
          )}
          {/* On a phone there is room for the back button and the page name only. */}
          <div className={cn("flex min-w-0 items-center gap-2", parent && "max-md:hidden")}>
            <span className="truncate text-text-muted">{t("orgName")}</span>
            {separator}
            {parent && (
              <>
                <Link
                  href={parent.href}
                  className="shrink-0 rounded-sm text-text-muted outline-none hover:text-text-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {parent.label}
                </Link>
                {section && separator}
              </>
            )}
          </div>
          {section && (
            <bdi aria-current="page" className="truncate font-medium text-text-strong">
              {section}
            </bdi>
          )}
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
          <Button variant="quiet" size="icon" aria-label={t("help")}>
            <MessageQuestion className="size-[18px]" />
          </Button>
          <Button variant="quiet" size="icon" aria-label={t("notifications")} className="relative">
            <Notification className="size-[18px]" />
            <span className="absolute end-2 top-2 size-1.5 rounded-full bg-negative-line ring-2 ring-page" />
          </Button>
          <ThemeToggle />
          <LocaleSwitch />
          <span className="mx-1 h-7 w-px bg-line" />
          <InitialsAvatar initials="LA" size="sm" className="text-accent-text" />
        </div>
      </div>
    </header>
  );
}
