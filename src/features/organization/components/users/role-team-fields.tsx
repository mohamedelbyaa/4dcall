"use client";

import { useTranslations } from "next-intl";
import { SelectField } from "@/components/shared/select-field";
import { assignableRoles } from "../../lib/access";
import type { Role } from "../../lib/types";

/** Role and team, with one line on what the role may do. An Admin belongs to no team. */
export function RoleTeamFields({
  role,
  team,
  teams,
  onRole,
  onTeam,
}: {
  role: Role;
  team: string;
  teams: string[];
  onRole: (role: Role) => void;
  onTeam: (team: string) => void;
}) {
  const t = useTranslations("Organization");
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <SelectField
          label={t("users.columns.role")}
          value={role}
          options={assignableRoles.map((r) => ({ value: r, label: t(`roles.names.${r}`) }))}
          onChange={onRole}
        />
        <p className="text-micro text-text-muted">{t(`roles.about.${role}`)}</p>
      </div>
      {role !== "admin" && (
        <SelectField
          label={t("users.columns.team")}
          value={team}
          options={teams.map((v) => ({ value: v, label: v }))}
          onChange={onTeam}
        />
      )}
    </div>
  );
}
