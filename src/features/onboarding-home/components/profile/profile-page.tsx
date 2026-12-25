"use client";

import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/shared/page-header";
import { PageTabs } from "@/components/shared/page-tabs";
import { profileSections, type ProfileSection } from "../../lib/profile";
import { useProfile } from "../../lib/profile-store";
import type { ProfileData } from "../../services/get-profile";
import { NotificationSettings } from "./notification-settings";
import { PersonalForm } from "./personal-form";
import { PreferencesForm } from "./preferences-form";
import { SecuritySettings } from "./security-settings";

const profileHref = (section: ProfileSection) =>
  section === "personal" ? "/profile" : `/profile/${section}`;

/** My profile (3.x, Figma P4 – P6 and N5): everything here is about the signed-in user only. */
export function ProfilePage({ data, section }: { data: ProfileData; section: ProfileSection }) {
  const t = useTranslations("Profile");
  const role = useTranslations("Organization.roles.names");
  const common = useTranslations("Common");
  const profile = useProfile(data.profile);
  const { viewer } = data;
  const who = [profile.personal.fullName, role(viewer.role), viewer.team].filter(Boolean);
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        subtitle={who.map((part) => `\u2068${part}\u2069`).join(" · ")}
      />
      <PageTabs
        label={t("tabsLabel")}
        active={section}
        soonLabel={common("soon")}
        tabs={profileSections.map((key) => ({
          key,
          label: t(`tabs.${key}`),
          href: profileHref(key),
        }))}
      />
      {section === "personal" && <PersonalForm saved={profile.personal} />}
      {section === "preferences" && <PreferencesForm saved={profile.preferences} />}
      {section === "security" && (
        <SecuritySettings sessions={profile.sessions} now={data.now} timeZone={data.timeZone} />
      )}
      {section === "notifications" && (
        <NotificationSettings saved={profile.notifications} defaults={data.defaultNotifications} />
      )}
    </div>
  );
}
