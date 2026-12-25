"use client";

import { useTranslations } from "next-intl";
import { Fragment, useState } from "react";
import { Lock } from "@/components/icons";
import { ChipsField } from "@/components/shared/chips-field";
import { SectionCard } from "@/components/shared/section-card";
import { ToggleRow } from "@/components/shared/toggle-row";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSaved, useSection } from "../../hooks/use-section";
import { recipientsFor } from "../../lib/settings";
import {
  notifyGroups,
  type HoursSettings,
  type LoadedSettings,
  type NotificationSettings,
  type NotifyEvent,
  type NotifyGroup,
  type NotifyRule,
  type Recipient,
} from "../../lib/types";
import { ItemDialog, RowButton } from "../item-dialog";
import { SettingsFrame } from "../settings-frame";
import { useHoursText } from "../use-hours-text";

/** 14.11 Notifications of the whole organization (Figma 649:20288). */
export function NotificationsPage({
  data,
  saved,
  hours,
}: {
  data: LoadedSettings;
  saved: NotificationSettings;
  hours: HoursSettings;
}) {
  const t = useTranslations("Settings.notifications");
  const s = useTranslations("Settings");
  const page = useSection("notifications", saved, data.viewer.name);
  const { events, quietHours } = page.value;
  const { days } = useSaved("hours", hours);
  const { summary } = useHoursText();
  const [editing, setEditing] = useState<NotifyEvent | null>(null);
  const setRule = (event: NotifyEvent, patch: Partial<NotifyRule>) =>
    page.set({ events: { ...events, [event]: { ...events[event], ...patch } } });
  const head = "h-9 text-mini font-medium text-text-muted";

  return (
    <SettingsFrame data={data} section="notifications" saving={page}>
      <SectionCard title={t("events")} subtitle={t("eventsNote")}>
        <Table aria-label={t("events")}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={head}>{t("event")}</TableHead>
              <TableHead className={head}>{t("who")}</TableHead>
              <TableHead className={head}>{t("inApp")}</TableHead>
              <TableHead className={head}>{t("email")}</TableHead>
              <TableHead className={head}>{t("optional")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(Object.keys(notifyGroups) as NotifyGroup[]).map((group) => (
              <Fragment key={group}>
                <TableRow className="border-0 hover:bg-transparent">
                  <TableHead scope="colgroup" colSpan={5} className={head}>
                    {t(`groups.${group}`)}
                  </TableHead>
                </TableRow>
                {notifyGroups[group].map((event) => {
                  const rule = events[event];
                  const name = t(`list.${event}.title`);
                  return (
                    <TableRow key={event}>
                      <TableCell className="min-w-52 py-3 whitespace-normal">
                        <p className="text-mini font-medium text-text-strong">{name}</p>
                        <p className="text-micro text-text-muted">{t(`list.${event}.when`)}</p>
                      </TableCell>
                      <TableCell>
                        <span className="flex flex-wrap items-center gap-1.5">
                          {rule.to.map((r) => (
                            <Badge key={r} variant="neutral">
                              {t(`recipients.${r}`)}
                            </Badge>
                          ))}
                          <RowButton
                            label={t("editOf", { name })}
                            onClick={() => setEditing(event)}
                          >
                            {s("edit")}
                          </RowButton>
                        </span>
                      </TableCell>
                      <TableCell>
                        {rule.inApp === null ? (
                          <span aria-label={t("never")}>—</span>
                        ) : (
                          <Switch
                            aria-label={t("switchOf", { channel: t("inApp"), name })}
                            checked={rule.inApp}
                            // A required alert has to reach people somewhere.
                            disabled={typeof rule.optional === "string"}
                            onCheckedChange={(inApp) => setRule(event, { inApp })}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          aria-label={t("switchOf", { channel: t("email"), name })}
                          checked={rule.email}
                          disabled={rule.inApp === null}
                          onCheckedChange={(email) => setRule(event, { email })}
                        />
                      </TableCell>
                      <TableCell>
                        {typeof rule.optional === "string" ? (
                          <Badge variant="neutral">
                            <Lock />
                            {t(rule.optional)}
                          </Badge>
                        ) : (
                          <Switch
                            aria-label={t("switchOf", { channel: t("optional"), name })}
                            checked={rule.optional}
                            onCheckedChange={(optional) => setRule(event, { optional })}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </SectionCard>
      <SectionCard title={t("quiet")}>
        <ToggleRow
          label={t("quietLabel")}
          hint={t("quietHint", { hours: summary(days), timeZone: data.timeZone })}
          checked={quietHours}
          onChange={(on) => page.set({ quietHours: on })}
        />
        <p className="rounded-2xl bg-surface-muted p-3 text-micro text-text-muted">
          {t("quietNote")}
        </p>
      </SectionCard>
      {editing && (
        <RecipientsDialog
          event={editing}
          value={events[editing].to}
          onClose={() => setEditing(null)}
          onDone={(to) => {
            setRule(editing, { to });
            setEditing(null);
          }}
        />
      )}
    </SettingsFrame>
  );
}

function RecipientsDialog({
  event,
  value,
  onDone,
  onClose,
}: {
  event: NotifyEvent;
  value: Recipient[];
  onDone: (to: Recipient[]) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings.notifications");
  const s = useTranslations("Settings");
  const [to, setTo] = useState(value);
  const [checked, setChecked] = useState(false);
  return (
    <ItemDialog
      title={t(`list.${event}.title`)}
      body={t("whoBody")}
      onClose={onClose}
      onSubmit={() => (to.length ? onDone(to) : setChecked(true))}
    >
      <ChipsField
        label={t("who")}
        value={to}
        options={recipientsFor(event).map((r) => ({ value: r, label: t(`recipients.${r}`) }))}
        addLabel={s("addMore")}
        removeLabel={(name) => s("remove", { name })}
        error={checked && !to.length ? s("required") : undefined}
        onChange={(next) => setTo(next as Recipient[])}
      />
    </ItemDialog>
  );
}
