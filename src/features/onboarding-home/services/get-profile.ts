import { getViewer, type OrgViewer } from "@/features/organization";
import { defaultNotifications, profileAt } from "../data/profile";
import type { NotificationPrefs, Profile } from "../lib/profile";

export interface ProfileData {
  viewer: OrgViewer;
  profile: Profile;
  /** What "Reset to defaults" goes back to: the organization's own choices. */
  defaultNotifications: NotificationPrefs;
  now: number;
  timeZone: string;
}

/** Stand-in for the account API (read). The real call takes the user from the session: always your own. */
export async function getProfile(): Promise<ProfileData> {
  const viewer = await getViewer();
  const now = Date.now();
  return {
    viewer,
    profile: profileAt(now, viewer.name),
    defaultNotifications,
    now,
    timeZone: "Asia/Riyadh",
  };
}
