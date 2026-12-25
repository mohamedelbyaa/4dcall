import type { NotificationPrefs, Profile } from "../lib/profile";

// Mock data in the shape of the Demo file (My profile, P4 – P6 and N5). Read only by services/.

export const defaultNotifications: NotificationPrefs = {
  events: {
    mentions: { inApp: true, email: true, desktop: true },
    assigned: { inApp: true, email: false, desktop: true },
    slaRisk: { inApp: true, email: "off", desktop: true },
    slaBreached: { inApp: true, email: true, desktop: true },
    missedCalls: { inApp: true, email: "off", desktop: true },
    ticketUpdates: { inApp: true, email: true, desktop: false },
    statusChanged: { inApp: "required", email: "off", desktop: true },
    weeklyStats: { inApp: true, email: true, desktop: false },
    security: { inApp: "none", email: "required", desktop: "none" },
  },
  sound: true,
};

/** `name` is the signed-in person's, so the profile always matches the header. */
export const profileAt = (now: number, name: string): Profile => ({
  personal: {
    fullName: name,
    displayName: name.split(" ")[0],
    email: "layla@northstar.example",
    extension: "1001",
    mobile: "+966501234567",
    jobTitle: "",
    photo: null,
  },
  preferences: {
    timeZone: "Asia/Riyadh",
    dateFormat: "d MMM yyyy",
    timeFormat: "24",
    startPage: "home",
  },
  notifications: defaultNotifications,
  sessions: [
    {
      id: "s1",
      browser: "Chrome",
      os: "Windows",
      phone: false,
      city: "Riyadh",
      country: "Saudi Arabia",
      lastSeen: null,
      current: true,
    },
    {
      id: "s2",
      browser: "Safari",
      os: "iPhone",
      phone: true,
      city: "Jeddah",
      lastSeen: new Date(now - 2 * 3_600_000).toISOString(),
      current: false,
    },
    {
      id: "s3",
      browser: "Chrome",
      os: "macOS",
      phone: false,
      city: "Riyadh",
      lastSeen: new Date(now - 26 * 3_600_000).toISOString(),
      current: false,
    },
  ],
});
