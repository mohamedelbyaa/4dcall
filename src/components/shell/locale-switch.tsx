"use client";

import { Translate } from "@/components/icons";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function LocaleSwitch() {
  const t = useTranslations("Locale");
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";

  return (
    <Link
      href={pathname}
      locale={other}
      aria-label={t("switchTo")}
      title={t("switchTo")}
      className="inline-flex size-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text-strong"
    >
      <Translate className="size-[18px]" />
    </Link>
  );
}
