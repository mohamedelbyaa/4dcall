"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { FormField } from "@/components/shared/form-field";
import type { Holiday } from "../../lib/types";
import { ItemDialog } from "../item-dialog";

export function HolidayDialog({
  holiday,
  title,
  by,
  onDone,
  onDelete,
  onClose,
}: {
  /** Null = a new one. */
  holiday: Holiday | null;
  title: string;
  /** Who adds a new one. */
  by: string;
  onDone: (holiday: Holiday) => void;
  onDelete: (holiday: Holiday) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings.hours");
  const s = useTranslations("Settings");
  const [name, setName] = useState(holiday?.name ?? "");
  const [from, setFrom] = useState(holiday?.from ?? "");
  const [to, setTo] = useState(holiday?.to ?? "");
  const [checked, setChecked] = useState(false);
  const official = holiday?.official ?? null;
  const errors = {
    name: official || name.trim() ? undefined : s("required"),
    from: from ? undefined : s("required"),
    to: !to || to >= from ? undefined : t("badRange"),
  };
  const error = checked ? errors : ({} as Partial<typeof errors>);
  return (
    <ItemDialog
      title={title}
      body={t(official ? "officialBody" : "addBody")}
      onClose={onClose}
      onDelete={holiday ? () => onDelete(holiday) : undefined}
      onSubmit={() => {
        if (Object.values(errors).some(Boolean)) return setChecked(true);
        onDone({
          id: holiday?.id ?? crypto.randomUUID(),
          official,
          name: name.trim(),
          from,
          to: to || from,
          addedBy: holiday ? holiday.addedBy : by,
        });
      }}
    >
      {!official && (
        <FormField
          label={t("name")}
          value={name}
          maxLength={60}
          error={error.name}
          onChange={(e) => setName(e.target.value)}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label={t("firstDay")}
          type="date"
          value={from}
          error={error.from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <FormField
          label={t("lastDay")}
          type="date"
          min={from}
          value={to}
          hint={t("lastDayHint")}
          error={error.to}
          onChange={(e) => setTo(e.target.value)}
        />
      </div>
    </ItemDialog>
  );
}
