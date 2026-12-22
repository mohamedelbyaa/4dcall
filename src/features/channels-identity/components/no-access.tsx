import { useTranslations } from "next-intl";
import { ShieldTick } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";

/** The server said this user can't open the page (08_permissions_matrix: agents have no Channels). */
export function NoAccess() {
  const t = useTranslations("Channels.noAccess");
  return (
    <EmptyState
      icon={ShieldTick}
      title={t("title")}
      description={t("body")}
      className="rounded-[32px] bg-surface py-24"
    />
  );
}
