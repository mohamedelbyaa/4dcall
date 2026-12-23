"use client";

import { Translate } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function LocaleSwitch() {
  const t = useTranslations("Locale");
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";

  return (
    <Button variant="quiet" size="icon" asChild>
      <Link href={pathname} locale={other} aria-label={t("switchTo")} title={t("switchTo")}>
        <Translate className="size-[18px]" />
      </Link>
    </Button>
  );
}
