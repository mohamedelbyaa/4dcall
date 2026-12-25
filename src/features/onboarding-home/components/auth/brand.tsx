"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Fragment } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/images/4d-company.webp"
      width={size}
      height={size}
      alt=""
      priority
      className={cn("object-contain", className)}
    />
  );
}

/** "English · العربية": each language under its own name. */
export function LanguageLinks() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t("language")} className="flex items-center gap-1.5 text-mini">
      {[...locales].reverse().map((l, i) => (
        <Fragment key={l}>
          {i > 0 && (
            <span aria-hidden="true" className="text-text-subtle">
              ·
            </span>
          )}
          <Link
            href={pathname}
            locale={l}
            lang={l}
            aria-current={l === locale ? "true" : undefined}
            className={cn(
              "rounded-md px-1 py-1.5 outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50",
              l === locale ? "font-medium text-accent-text" : "text-text-muted",
            )}
          >
            {l === "ar" ? "العربية" : "English"}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
