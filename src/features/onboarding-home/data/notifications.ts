import type { AppNotification, NotificationEvent } from "../lib/notifications";

// Mock data in the shape of the Demo file (Flow "Notifications", N1 and N2). Read only by services/.

export const timeZone = "Asia/Riyadh";

const minute = 60_000;
const hour = 60 * minute;

type Seed = [id: string, ago: number, event: NotificationEvent, href?: string, unread?: "unread"];

const seeds: Seed[] = [
  [
    "n1",
    2 * minute,
    {
      kind: "mention",
      by: "Omar Khalid",
      text: "Can you check the call recording?",
      about: "Refund not received after 5 days",
    },
    "/chat?conversation=c-ali",
    "unread",
  ],
  [
    "n2",
    6 * minute,
    { kind: "assigned", contact: "Khalid Yasser", channel: "whatsapp", team: "Customer Care" },
    "/chat?conversation=c-khalid",
    "unread",
  ],
  [
    "n3",
    9 * minute,
    { kind: "firstReplyDue", contact: "Noura Alqahtani", channel: "whatsapp", minutes: 4 },
    "/chat?conversation=c-noura",
    "unread",
  ],
  [
    "n4",
    21 * minute,
    { kind: "missedCall", phone: "+966552104471", voicemailSec: 38 },
    undefined,
    "unread",
  ],
  [
    "n5",
    hour,
    { kind: "ticketWaiting", ticket: "INC-1047", by: "Khalid Alzahrani" },
    "/tickets/INC-1047",
    "unread",
  ],
  [
    "n6",
    26 * hour,
    { kind: "statusChanged", status: "break", by: "Huda Zahrani", reason: "meeting" },
  ],
  [
    "n7",
    28 * hour,
    { kind: "assigned", contact: "Mazin Ashmawi", channel: "call", team: "Customer Care" },
    "/chat?conversation=c-mazin",
  ],
  [
    "n8",
    30 * hour,
    { kind: "resolutionOverdue", ticket: "INC-1053", team: "Support & Operations" },
    "/tickets/INC-1053",
  ],
  [
    "n9",
    54 * hour,
    {
      kind: "mention",
      by: "Sara Al-Qahtani",
      text: "The customer asked for an Arabic invoice",
      about: "INC-1050",
    },
    "/tickets/INC-1050",
  ],
  [
    "n10",
    56 * hour,
    { kind: "assigned", contact: "Ahmad Altaisani", channel: "instagram", team: "Customer Care" },
    "/chat?conversation=c-ahmad",
  ],
  ["n11", 98 * hour, { kind: "weeklyStats", handled: 142, handleSec: 252 }],
  [
    "n12",
    101 * hour,
    {
      kind: "mention",
      by: "Mona Osman",
      text: "Please call this customer before noon",
      about: "INC-1049",
    },
    "/tickets/INC-1049",
  ],
];

/** Times are relative to the visit, so the list always looks current. */
export const notificationsAt = (now: number): AppNotification[] =>
  seeds.map(([id, ago, event, href, unread]) => ({
    ...event,
    id,
    at: new Date(now - ago).toISOString(),
    read: !unread,
    href,
  }));
