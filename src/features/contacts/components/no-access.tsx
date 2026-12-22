import { useTranslations } from "next-intl";
import { ShieldTick } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";

/** The server said this user can't see contacts. */
export function NoAccess() {
  const t = useTranslations("Contacts.noAccess");
  return (
    <EmptyState
      icon={ShieldTick}
      title={t("title")}
      description={t("body")}
      className="rounded-[32px] bg-surface py-24"
    />
  );
}
