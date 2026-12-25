import type { RequestCategory, RequestPriority, RequestStatus, SupportRequest } from "../lib/help";

// Mock data in the shape of the Demo file (Help, H4 and H5). Read only by services/.

export const timeZone = "Asia/Riyadh";

const minute = 60_000;
const day = 86_400_000;

type Seed = [
  id: number,
  subject: string,
  category: RequestCategory,
  priority: RequestPriority,
  status: RequestStatus,
  /** Minutes since the last change, and before that since it was opened. */
  updated: number,
  open: number,
];

const seeds: Seed[] = [
  [1046, 'WhatsApp template "order_update" rejected twice', "whatsapp", "normal", "open", 120, 300],
  [1043, "Need VAT number on November invoice", "billing", "low", "open", 1500, 200],
  [1039, "Export of call report times out", "reports", "normal", "resolved", 22 * 1440, 2880],
  [1031, "Port +966 12 600 4410 from STC", "voice", "normal", "resolved", 27 * 1440, 7200],
  [1027, "Agent cannot hear caller on Firefox", "voice", "high", "resolved", 34 * 1440, 600],
  [1020, "Add 5 seats before Ramadan campaign", "billing", "low", "closed", 41 * 1440, 1440],
  [
    1016,
    "Duplicate tickets from one conversation",
    "tickets",
    "normal",
    "resolved",
    48 * 1440,
    900,
  ],
  [1012, "Supervisor cannot see the Billing team", "team", "normal", "resolved", 55 * 1440, 400],
  [
    1009,
    "WhatsApp messages arrive 10 minutes late",
    "whatsapp",
    "high",
    "resolved",
    61 * 1440,
    500,
  ],
  [1005, "Weekly report shows the wrong time zone", "reports", "low", "closed", 70 * 1440, 1440],
  [1002, "Voicemail greeting plays in English only", "voice", "normal", "closed", 78 * 1440, 3000],
];

export function supportRequestsAt(now: number): SupportRequest[] {
  const at = (minutes: number) => new Date(now - minutes * minute).toISOString();
  return [
    {
      id: "SR-1048",
      subject: "Incoming calls go to voicemail on +966 11 520 1856",
      category: "voice",
      priority: "high",
      status: "waiting",
      affected: "+966115201856",
      openedAt: at(37),
      updatedAt: at(10),
      assignee: "Omar",
      messages: [
        {
          id: "m1",
          by: "Sara",
          support: false,
          at: at(37),
          text: "For the last half hour every incoming call goes straight to voicemail. 3 agents are Available.",
          files: ["call-flow-screenshot.png"],
        },
        {
          id: "m2",
          by: "Omar",
          support: true,
          at: at(10),
          text: 'Thanks Sara. The queue "Sales" has no agents after the edit, so calls overflow to voicemail. Can you confirm the 3 agents should be in Sales, not Support?',
          files: [],
        },
      ],
    },
    ...seeds.map(([id, subject, category, priority, status, updated, open]): SupportRequest => {
      const openedAt = at(updated + open);
      return {
        id: `SR-${id}`,
        subject,
        category,
        priority,
        status,
        openedAt,
        updatedAt: at(updated),
        assignee: Date.parse(openedAt) < now - day ? "Omar" : null,
        messages: [
          { id: "m1", by: "Sara", support: false, at: openedAt, text: subject, files: [] },
        ],
      };
    }),
  ];
}
