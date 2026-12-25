"use client";

import { useTranslations } from "next-intl";
import { NoAccess } from "@/components/shared/no-access";
import type { SettingsSection } from "@/features/organization";
import type { SettingsData } from "../lib/types";
import { DispositionsPage } from "./dispositions/dispositions-page";
import { FieldsPage } from "./fields/fields-page";
import { HoursPage } from "./hours/hours-page";
import { NotificationsPage } from "./notifications/notifications-page";
import { OverviewPage } from "./overview-page";
import { RecordingPage } from "./recording/recording-page";
import { RepliesPage } from "./replies/replies-page";
import { TagsPage } from "./tags/tags-page";
import { TicketSettingsPage } from "./tickets/ticket-settings-page";

/** One page of Settings. The server sends only what this user may open. */
export function SettingsPage({
  data,
  section,
}: {
  data: SettingsData;
  section: SettingsSection | "overview";
}) {
  const t = useTranslations("Settings.noAccess");
  const none = <NoAccess title={t("title")} body={t("body")} />;
  if (data.access === "none") return none;
  const s = data.settings;
  switch (section) {
    case "overview":
      return data.access === "manage" ? <OverviewPage data={data} /> : none;
    case "hours":
      return s.hours ? <HoursPage data={data} saved={s.hours} /> : none;
    case "tickets":
      return s.tickets ? <TicketSettingsPage data={data} saved={s.tickets} /> : none;
    case "tags":
      return s.tags ? <TagsPage data={data} saved={s.tags} /> : none;
    case "replies":
      return s.replies ? <RepliesPage data={data} saved={s.replies} /> : none;
    case "dispositions":
      return s.dispositions ? <DispositionsPage data={data} saved={s.dispositions} /> : none;
    case "fields":
      return s.fields ? <FieldsPage data={data} saved={s.fields} /> : none;
    case "recording":
      return s.recording ? <RecordingPage data={data} saved={s.recording} /> : none;
    case "notifications":
      return s.notifications && s.hours ? (
        <NotificationsPage data={data} saved={s.notifications} hours={s.hours} />
      ) : (
        none
      );
  }
}
