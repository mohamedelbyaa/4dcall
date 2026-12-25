"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { SectionCard } from "@/components/shared/section-card";
import { ToggleRow } from "@/components/shared/toggle-row";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  notificationEvents,
  notifyChannels,
  setCell,
  type NotificationPrefs,
} from "../../lib/profile";
import { saveProfile } from "../../services/profile";
import { FormActions, useSave } from "./form-actions";

/** Which notifications reach this user, and where (Figma N5). An admin's choices are locked. */
export function NotificationSettings({
  saved,
  defaults,
}: {
  saved: NotificationPrefs;
  defaults: NotificationPrefs;
}) {
  const t = useTranslations("Profile.notifications");
  const [draft, setDraft] = useState(saved);
  const { state, run } = useSave();
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  return (
    <SectionCard title={t("title")} subtitle={t("subtitle")}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => saveProfile("notifications", draft), t("saved"));
        }}
      >
        <table className="w-full text-start">
          <thead>
            <tr className="border-b border-line text-micro text-text-muted">
              <th scope="col" className="pb-2 text-start font-medium">
                {t("event")}
              </th>
              {notifyChannels.map((channel) => (
                <th key={channel} scope="col" className="w-16 pb-2 text-center font-medium sm:w-24">
                  {t(`channels.${channel}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {notificationEvents.map((event) => {
              const cells = draft.events[event];
              return (
                <tr key={event}>
                  <th scope="row" className="py-3 pe-3 text-start font-normal">
                    <span className="block text-body-xxs font-medium text-text-strong">
                      {t(`events.${event}.label`)}
                    </span>
                    <span className="block pt-0.5 text-micro text-text-muted">
                      {t(`events.${event}.hint`)}
                      {cells.email === "off" && <> · {t("emailOff")}</>}
                      {cells.inApp === "required" && <> · {t("inAppRequired")}</>}
                    </span>
                  </th>
                  {notifyChannels.map((channel) => {
                    const cell = cells[channel];
                    return (
                      <td key={channel} className="py-3 text-center">
                        {cell === "none" ? (
                          <span className="text-text-subtle">
                            <span aria-hidden="true">—</span>
                            <span className="sr-only">{t("none")}</span>
                          </span>
                        ) : cell === "required" ? (
                          <span className="text-micro font-medium text-text-muted">
                            {t("required")}
                          </span>
                        ) : (
                          <Switch
                            className="align-middle"
                            aria-label={t("switch", {
                              event: t(`events.${event}.label`),
                              channel: t(`channels.${channel}`),
                            })}
                            checked={cell === true}
                            disabled={cell === "off"}
                            onCheckedChange={(on) => setDraft(setCell(draft, event, channel, on))}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="border-t border-line">
          <ToggleRow
            label={t("sound")}
            hint={t("soundHint")}
            checked={draft.sound}
            onChange={(sound) => setDraft({ ...draft, sound })}
          />
        </div>
        <FormActions
          state={state}
          dirty={dirty}
          saveLabel={t("save")}
          onCancel={() => setDraft(saved)}
        >
          <Button
            type="button"
            variant="ghost"
            className="h-10 rounded-xl px-2 text-accent-text"
            onClick={() => setDraft(defaults)}
          >
            {t("reset")}
          </Button>
        </FormActions>
      </form>
    </SectionCard>
  );
}
