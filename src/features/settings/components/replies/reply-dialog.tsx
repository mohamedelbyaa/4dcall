"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ChipsField } from "@/components/shared/chips-field";
import { FormField, TextareaField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { shortcutProblem } from "../../lib/settings";
import { replyChannels, type QuickReply, type ReplyChannel } from "../../lib/types";
import { ItemDialog } from "../item-dialog";

export function ReplyDialog({
  reply,
  replies,
  onDone,
  onDelete,
  onClose,
}: {
  /** Null = a new one. */
  reply: QuickReply | null;
  replies: QuickReply[];
  onDone: (reply: QuickReply) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings.replies");
  const s = useTranslations("Settings");
  const [draft, setDraft] = useState<QuickReply>(
    reply ?? { id: "", shortcut: "", title: "", lang: "ar", channels: [], text: "", uses: 0 },
  );
  const [checked, setChecked] = useState(false);
  const set = (patch: Partial<QuickReply>) => setDraft((d) => ({ ...d, ...patch }));
  const shortcut = draft.shortcut.trim().replace(/^\//, "").toLowerCase();
  const problem = shortcutProblem(shortcut, draft.id, replies);
  const errors = {
    shortcut: problem ? t(`problems.${problem}`) : undefined,
    title: draft.title.trim() ? undefined : s("required"),
    text: draft.text.trim() ? undefined : s("required"),
  };
  const error = checked ? errors : ({} as Partial<typeof errors>);
  return (
    <ItemDialog
      title={reply ? t("editOf", { name: `/${reply.shortcut}` }) : t("add")}
      body={t("dialogBody")}
      onClose={onClose}
      onDelete={reply ? () => onDelete(reply.id) : undefined}
      onSubmit={() => {
        if (Object.values(errors).some(Boolean)) return setChecked(true);
        onDone({
          ...draft,
          id: draft.id || crypto.randomUUID(),
          shortcut,
          title: draft.title.trim(),
          text: draft.text.trim(),
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          ltr
          label={t("shortcut")}
          placeholder="/greet"
          value={draft.shortcut}
          maxLength={30}
          autoCapitalize="none"
          error={error.shortcut}
          onChange={(e) => set({ shortcut: e.target.value })}
        />
        <SelectField
          label={t("lang")}
          value={draft.lang}
          options={(["ar", "en"] as const).map((l) => ({ value: l, label: t(`langs.${l}`) }))}
          onChange={(lang) => set({ lang })}
        />
      </div>
      <FormField
        label={t("title")}
        value={draft.title}
        maxLength={60}
        error={error.title}
        onChange={(e) => set({ title: e.target.value })}
      />
      <TextareaField
        label={t("text")}
        dir={draft.lang === "ar" ? "rtl" : "ltr"}
        value={draft.text}
        maxLength={1000}
        hint={t("textHint")}
        error={error.text}
        onChange={(e) => set({ text: e.target.value })}
      />
      <ChipsField
        label={t("onlyOn")}
        value={draft.channels}
        options={replyChannels.map((c) => ({ value: c, label: t(`channels.${c}`) }))}
        addLabel={s("addMore")}
        removeLabel={(name) => s("remove", { name })}
        onChange={(channels) => set({ channels: channels as ReplyChannel[] })}
      />
    </ItemDialog>
  );
}
