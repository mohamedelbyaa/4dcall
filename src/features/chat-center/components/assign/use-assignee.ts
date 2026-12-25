import { useTranslations } from "next-intl";
import { assignTeams, currentUserId, teammateById } from "../../data/mock-data";
import type { Assignee } from "../../lib/types";

/** "Omar K.": a full name doesn't fit the header's button. */
const shortName = (name: string) => {
  const [first, last] = name.split(" ");
  return last ? `${first} ${last[0]}.` : first;
};

/** The names of who has a conversation. */
export function useAssigneeName() {
  const t = useTranslations("Chat.assign");
  return (to: Assignee, form: "full" | "short" = "full") => {
    if (to.kind === "person" && to.id === currentUserId) return t("you");
    const name =
      (to.kind === "team"
        ? assignTeams.find((team) => team.id === to.id)?.name
        : teammateById(to.id)?.name) ?? "";
    return form === "short" && to.kind === "person" ? shortName(name) : name;
  };
}
