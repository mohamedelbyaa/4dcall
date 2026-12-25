import { ArrowRight2, MessageQuestion } from "@/components/icons";
import { useTranslations } from "next-intl";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { HeaderTool } from "./header-tools";
import { LocaleSwitch } from "./locale-switch";

const separator = "size-3.5 shrink-0 text-text-subtle rtl:rotate-180";

export function AppHeader({
  section,
  parent,
}: {
  /** Name of the page. Missing while it loads. */
  section?: string;
  /** For a page inside another one: the page its breadcrumb link opens. */
  parent?: { label: string; href: string };
}) {
  const t = useTranslations("Shell");

  return (
    <header className="sticky top-0 z-20 bg-page/80 px-6 backdrop-blur-md">
      <div className="flex h-header items-center gap-4">
        <nav aria-label={t("breadcrumb")} className="flex min-w-0 items-center gap-2 text-sm">
          {/* A phone only has room for the way back. */}
          <span className={cn("truncate text-text-muted", parent && "max-md:hidden")}>
            {t("orgName")}
          </span>
          <ArrowRight2 className={cn(separator, parent && "max-md:hidden")} />
          {parent && (
            <>
              <Link
                href={parent.href}
                className="truncate rounded-sm text-text-muted outline-none hover:text-text-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 md:shrink-0"
              >
                {parent.label}
              </Link>
              {section && <ArrowRight2 className={cn(separator, "max-md:hidden")} />}
            </>
          )}
          {section && (
            <bdi
              aria-current="page"
              className={cn("truncate font-medium text-text-strong", parent && "max-md:hidden")}
            >
              {section}
            </bdi>
          )}
        </nav>

        <div className="ms-auto flex items-center gap-1.5">
          <HeaderTool name="search" />
          <Button variant="quiet" size="icon" asChild className="max-sm:hidden">
            <Link href="/help" aria-label={t("help")} title={t("help")}>
              <MessageQuestion className="size-[18px]" />
            </Link>
          </Button>
          <HeaderTool name="notifications" />
          <ThemeToggle />
          <LocaleSwitch />
          <span className="mx-1 h-7 w-px bg-line max-sm:hidden" />
          <HeaderTool name="account" />
        </div>
      </div>
    </header>
  );
}
