import { useTranslations } from "next-intl";
import { TickCircle } from "@/components/icons";
import { cn } from "@/lib/utils";
import { passwordRules, type PasswordRule } from "../lib/profile";

/** What a new password needs, ticked while typing. `history` = this person had passwords before. */
export function PasswordRules({ password, history }: { password: string; history?: boolean }) {
  const t = useTranslations("Profile.security");
  return (
    <ul className="flex flex-col gap-1.5">
      {(Object.keys(passwordRules) as PasswordRule[]).map((rule) => (
        <Rule key={rule} met={passwordRules[rule](password)}>
          {t(`rules.${rule}`)}
        </Rule>
      ))}
      {/* Only the server knows the old ones, so this is never ticked here. */}
      {history && <Rule met={false}>{t("rules.history")}</Rule>}
    </ul>
  );
}

function Rule({ met, children }: { met: boolean; children: string }) {
  const t = useTranslations("Profile.security");
  return (
    <li
      className={cn(
        "flex items-center gap-2 text-micro",
        met ? "text-positive" : "text-text-muted",
      )}
    >
      {met ? (
        <TickCircle className="size-3.5" />
      ) : (
        <span className="mx-[5px] size-1 rounded-full bg-current" />
      )}
      {children}
      {met && <span className="sr-only">({t("met")})</span>}
    </li>
  );
}
