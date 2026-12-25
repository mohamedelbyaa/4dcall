import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { DeadLink } from "./auth-parts";

export function ExpiredReset() {
  const t = useTranslations("Auth.reset");
  return (
    <DeadLink title={t("expiredTitle")} body={t("expiredBody")}>
      <Button asChild className="h-11 w-full rounded-xl">
        <Link href="/forgot-password">{t("newLink")}</Link>
      </Button>
    </DeadLink>
  );
}

export function ExpiredInvite() {
  const t = useTranslations("Auth.invite");
  return <DeadLink title={t("expiredTitle")} body={t("expiredBody")} />;
}
