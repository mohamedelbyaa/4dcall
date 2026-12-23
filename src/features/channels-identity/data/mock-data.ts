import type { ChannelHubData, LinkableChannel, LinkedAccount } from "../lib/types";

// Mock data from the Demo file (MOD-02, 11.1 and 4.4). Only services/ reads it.

export const channelHub: ChannelHubData = {
  access: "manage",
  stats: {
    interactionsToday: 1248,
    identityCoverage: 68,
    incidents: { count: 1, last: { kind: "instagram", daysAgo: 2 } },
  },
  channels: [
    {
      kind: "voice",
      status: "healthy",
      connectable: false,
      detail: { key: "voice", numbers: 8, flows: 6, uptime: 99.9 },
    },
    {
      kind: "whatsapp",
      status: "healthy",
      connectable: false,
      detail: { key: "whatsapp", numbers: 1, templates: 14 },
    },
    {
      kind: "instagram",
      status: "expiring",
      connectable: true,
      detail: { key: "tokenExpires", handle: "@northstar", days: 5 },
      saved: { name: "Northstar · Instagram", pageId: "104829371650213" },
    },
    { kind: "messenger", status: "notConnected", connectable: true },
    { kind: "email", status: "notConnected", connectable: false },
    { kind: "livechat", status: "notConnected", connectable: false },
    { kind: "sms", status: "later", connectable: false },
    { kind: "telegram", status: "later", connectable: false },
  ],
};

export interface DirectoryAccount extends LinkedAccount {
  channel: LinkableChannel;
  /** Contact the account belongs to now; null = free. */
  linkedTo: string | null;
}

export const accounts: DirectoryAccount[] = [
  {
    id: "ms-nourasaad",
    channel: "messenger",
    name: "N. Alqahtani",
    initials: "NA",
    handle: "@nourasaad",
    linkedTo: null,
    conversationCount: 1,
    messages: [
      {
        id: "ms1",
        kind: "in",
        time: "15:20",
        text: "Hi, I sent the refund form for order 4418. Did it arrive?",
      },
      {
        id: "ms2",
        kind: "out",
        time: "15:34",
        text: "Yes, we have it. Finance is reviewing it now.",
      },
    ],
  },
  {
    id: "ms-n.alqahtani92",
    channel: "messenger",
    name: "N. Alqahtani",
    initials: "NA",
    handle: "@n.alqahtani92",
    linkedTo: "Nasser Alqahtani",
    conversationCount: 1,
    messages: [],
  },
  {
    id: "ms-khalid.yasser",
    channel: "messenger",
    name: "Khalid Yasser",
    initials: "KY",
    handle: "@khalid.yasser",
    linkedTo: null,
    conversationCount: 1,
    messages: [
      { id: "ms1", kind: "in", time: "12:05", text: "Hello, how do I activate my account?" },
    ],
  },
];
