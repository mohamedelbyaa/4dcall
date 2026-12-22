import type { ComponentProps } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/** An action whose screen is not designed yet: visible, disabled, and says so. */
export function SoonButton({
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "disabled">) {
  const t = useTranslations("Channels");
  return (
    <span title={t("soon")} className="inline-flex cursor-not-allowed">
      <Button {...props} disabled>
        {children} <span className="sr-only">({t("soon")})</span>
      </Button>
    </span>
  );
}
