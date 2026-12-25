import type {
  Assignment,
  AssignTeam,
  Contact,
  ContactActivity,
  ContactNote,
  Conversation,
  InternalChat,
  Message,
  Teammate,
} from "../lib/types";

// Mock data copied from the Demo file (Chat center 4.1–4.3). Replaced by the
// API client later; screens only depend on the types.

const noura: Contact = {
  initials: "NA",
  name: "Noura Alqahtani",
  role: "Customer Experience Manager",
  company: "Riyadh Retail Co.",
  phone: "+966559876543",
  email: "noura@riyadhretail.example",
  address: "Olaya District, Riyadh",
  created: "12 Feb 2025",
  creator: "Layla Alharbi",
  access: "Support & Operations",
  segment: "Enterprise",
  budget: "SAR 120,000",
  requirementDate: "12 Sep 2026",
  tags: ["Priority", "Returning"],
  onlineChannels: ["call", "whatsapp", "instagram"],
  handles: { call: "+966559876543", whatsapp: "+966559876543", instagram: "@noura.alq" },
};

// One long thread across every channel, so the channel filter in the customer panel has
// something to show (Figma: Chat center 4.1–4.3).
const thread: Message[] = [
  { id: "d0", kind: "day", label: "Mon, 14 Dec" },
  {
    id: "a1",
    kind: "in",
    channel: "instagram",
    time: "09:12",
    text: "Hi! I saw your post about the new business plan. Is it available in Riyadh?",
  },
  {
    id: "a2",
    kind: "out",
    channel: "instagram",
    time: "09:20",
    text: "Hi Ali, yes it is. I can send you the details on WhatsApp if you like.",
  },
  { id: "a3", kind: "in", channel: "instagram", time: "09:22", text: "Sure, please do." },
  {
    id: "a4",
    kind: "out",
    channel: "whatsapp",
    time: "09:31",
    text: "Here is the plan summary and pricing. Let me know if you have questions.",
  },
  {
    id: "a5",
    kind: "in",
    channel: "whatsapp",
    time: "10:05",
    text: "Thanks. Can someone call me to go through it?",
  },
  {
    id: "a6",
    kind: "call",
    direction: "out",
    duration: "06:42",
    progress: 1,
    time: "11:30",
    summary:
      "Agent walked the customer through the business plan. Customer wants a quote for 12 seats and asked about payment by bank transfer.",
  },
  { id: "d1", kind: "day", label: "Yesterday", labelKey: "yesterday" },
  {
    id: "a7",
    kind: "in",
    channel: "messenger",
    time: "16:48",
    text: "Hello, I sent the signed form on Messenger. Did you get it?",
  },
  {
    id: "a8",
    kind: "out",
    channel: "messenger",
    time: "17:02",
    text: "Got it, thank you. Finance will issue the invoice today.",
  },
  {
    id: "a9",
    kind: "in",
    channel: "messenger",
    time: "17:05",
    text: "Great, and can you share the payment link when it's ready?",
  },
  {
    id: "a10",
    kind: "in",
    channel: "whatsapp",
    time: "19:40",
    text: "Also, is the first month included in the quote?",
  },
  {
    id: "a11",
    kind: "out",
    channel: "whatsapp",
    time: "19:52",
    text: "Yes, the first month is included. The payment link will follow tomorrow morning.",
  },
  { id: "d2", kind: "day", label: "Today", labelKey: "today" },
  {
    id: "m1",
    kind: "in",
    channel: "whatsapp",
    time: "09:03",
    text: "Hello, I need help confirming the status of my recent request.",
  },
  {
    id: "n1",
    kind: "note",
    authorId: "sara",
    time: "10:42",
    text: "Customer is asking about refund 4418. @Omar Khalid can you check the call recording before we approve?",
    editableUntil: Date.now() + 15 * 60_000,
    replies: [
      {
        id: "n1r1",
        authorId: "omar-k",
        time: "10:51",
        text: "Checked it. Approved \u2014 @Sara go ahead and confirm with the customer.",
      },
    ],
  },
  { id: "ic1", kind: "internal-chat", chatId: "ic-refund" },
  {
    id: "m2",
    kind: "out",
    channel: "whatsapp",
    time: "09:10",
    text: "Hello Ali, I can help with that. Let me review the request details.",
  },
  {
    id: "c1",
    kind: "call",
    direction: "in",
    duration: "01:29",
    progress: 0.4,
    time: "09:24",
    summary:
      "Customer asked about request status. Agent confirmed ownership and promised an update before end of day.",
  },
  {
    id: "a12",
    kind: "out",
    channel: "instagram",
    time: "09:40",
    text: "Thanks for the follow on Instagram! We've moved your request to priority.",
  },
  {
    id: "a13",
    kind: "out",
    channel: "messenger",
    time: "09:55",
    text: "Your invoice INV-2207 is ready. The payment link is on WhatsApp.",
  },
  {
    id: "m3",
    kind: "in",
    channel: "whatsapp",
    time: "10:12",
    text: "Thank you, I received the payment link.",
  },
];

function contactFor(name: string, initials: string, company: string, phone: string): Contact {
  const domain = company.toLowerCase().replace(/[^a-z]/g, "") + ".example";
  const email = `${name.split(" ")[0].toLowerCase()}@${domain}`;
  const handle = `@${name.split(" ")[0].toLowerCase()}`;
  return {
    ...noura,
    name,
    initials,
    company,
    phone,
    email,
    handles: { call: phone, whatsapp: phone, instagram: handle },
  };
}

/** The team (Flow 05 mention picker). The signed-in agent is Sara, like in the Demo file. */
export const teammates: Teammate[] = [
  {
    id: "sara",
    name: "Sara Al-Qahtani",
    initials: "SA",
    tone: "blue",
    status: "available",
    team: "Support & Operations",
    role: "Agent",
  },
  {
    id: "omar-k",
    name: "Omar Khalid",
    initials: "OK",
    tone: "sky",
    status: "available",
    team: "Billing",
    role: "Agent",
  },
  {
    id: "omar-a",
    name: "Omar Alqahtani",
    initials: "OA",
    tone: "emerald",
    status: "on-call",
    team: "Customer Care",
    role: "Agent",
  },
  {
    id: "mona",
    name: "Mona Osman",
    initials: "MO",
    tone: "violet",
    status: "break",
    team: "VIP",
    role: "Supervisor",
  },
  {
    id: "huda",
    name: "Huda Zahrani",
    initials: "HZ",
    tone: "amber",
    status: "offline",
    team: "Finance",
    role: "Agent",
  },
];

export const currentUserId = "sara";

export const assignTeams: AssignTeam[] = [
  { id: "customer-care", name: "Customer Care", waiting: 4 },
  { id: "billing", name: "Billing", waiting: 1 },
  { id: "vip", name: "VIP", waiting: 0 },
];

/** Open conversations per teammate. */
export const openConversations: Record<string, number> = {
  sara: 4,
  "omar-k": 3,
  "omar-a": 5,
  mona: 2,
  huda: 0,
};

export const assignments: Record<string, Assignment> = {
  "c-ali": { to: { kind: "person", id: "sara" } },
  "c-noura": { to: { kind: "person", id: "sara" } },
  "c-ahmad": { to: { kind: "person", id: "omar-a" } },
};

export const teammateById = (id: string) => teammates.find((m) => m.id === id);

export const conversations: Conversation[] = [
  {
    id: "c-ali",
    name: "Ali Abdul Ghaffar",
    initials: "AA",
    company: "Nafeth Safqa",
    preview: "Thank you, I received the payment link.",
    time: "2 min",
    channels: ["call", "whatsapp", "instagram", "messenger"],
    ai: true,
    unread: 2,
    status: "open",
    phone: "+966559876543",
    contact: {
      ...contactFor("Ali Abdul Ghaffar", "AA", "Nafeth Safqa", "+966559876543"),
      onlineChannels: ["call", "whatsapp", "instagram", "messenger"],
      handles: {
        call: "+966559876543",
        whatsapp: "+966559876543",
        instagram: "@ali.ghaffar",
        messenger: "Ali Abdul Ghaffar",
      },
    },
    messages: thread,
  },
  {
    id: "c-khalid",
    name: "Khalid Yasser",
    initials: "KY",
    company: "Independent",
    preview: "I need help with my account activation.",
    time: "8 min",
    channels: ["call"],
    unread: 0,
    status: "pending",
    phone: "+966501234567",
    contact: contactFor("Khalid Yasser", "KY", "Independent", "+966501234567"),
    messages: [
      { id: "d1", kind: "day", label: "Today", labelKey: "today" },
      { id: "m1", kind: "in", channel: "call", text: "I need help with my account activation." },
    ],
  },
  {
    id: "c-ahmad",
    name: "Ahmad Altaisani",
    initials: "AA",
    company: "MaridTech",
    preview: "The issue was resolved, thank you.",
    time: "18 min",
    channels: ["whatsapp"],
    unread: 0,
    status: "resolved",
    phone: "+966532221100",
    contact: contactFor("Ahmad Altaisani", "AA", "MaridTech", "+966532221100"),
    messages: [
      { id: "d1", kind: "day", label: "Today", labelKey: "today" },
      { id: "m1", kind: "in", text: "The issue was resolved, thank you.", channel: "whatsapp" },
    ],
  },
  {
    id: "c-noura",
    name: "Noura Alqahtani",
    initials: "NA",
    company: "Riyadh Retail Co.",
    preview: "Can you confirm the refund status?",
    time: "34 min",
    channels: ["call"],
    unread: 1,
    status: "open",
    phone: "+966559876543",
    contact: noura,
    messages: [
      { id: "d1", kind: "day", label: "Today", labelKey: "today" },
      { id: "m1", kind: "in", channel: "call", text: "Can you confirm the refund status?" },
    ],
  },
  {
    id: "c-mazin",
    name: "Mazin Ashmawi",
    initials: "MA",
    company: "Mimarwise",
    preview: "Please send the proposal again.",
    time: "1 hr",
    channels: ["whatsapp", "call"],
    unread: 2,
    status: "open",
    phone: "+966541112233",
    contact: contactFor("Mazin Ashmawi", "MA", "Mimarwise", "+966541112233"),
    messages: [
      { id: "d1", kind: "day", label: "Today", labelKey: "today" },
      { id: "m1", kind: "in", text: "Please send the proposal again.", channel: "whatsapp" },
    ],
  },
];

// Customer sidebar data by conversation id (one contact = one conversation).
// A customer who isn't listed has none yet.
export const internalChats: InternalChat[] = [
  {
    id: "ic-refund",
    conversationId: "c-ali",
    title: "Refund 4418 approval",
    memberIds: ["sara", "omar-k", "mona"],
    unread: 1,
    messages: [
      {
        id: "icm1",
        kind: "text",
        authorId: "sara",
        time: "10:51",
        quote: {
          label: "Customer · 10:21",
          text: "\u201cI want to follow up on refund 4418\u201d",
        },
        text: "@Omar Khalid can you check the call recording before we approve?",
      },
      {
        id: "icm2",
        kind: "text",
        authorId: "omar-k",
        time: "10:51",
        text: "Checked it. Approved \u2713",
      },
      {
        id: "icm3",
        kind: "system",
        event: "member-added",
        actorId: "sara",
        memberId: "mona",
      },
      {
        id: "icm4",
        kind: "text",
        authorId: "sara",
        time: "10:51",
        text: "@Mona Osman over 1,000 SAR \u2014 need your OK too.",
      },
      { id: "icm5", kind: "text", authorId: "mona", time: "10:55", text: "Approved. Go ahead." },
    ],
  },
  {
    id: "ic-escalation",
    conversationId: "c-ali",
    title: "Escalation \u00b7 wrong charge",
    memberIds: ["sara", "huda"],
    unread: 0,
    time: "Yesterday",
    resolved: true,
    messages: [
      {
        id: "ice1",
        kind: "text",
        authorId: "sara",
        time: "Yesterday",
        text: "@Huda customer was charged twice.",
      },
      {
        id: "ice2",
        kind: "text",
        authorId: "huda",
        time: "Yesterday",
        text: "Logged with finance.",
      },
    ],
  },
];

const sara = { name: "Sara Nasser", initials: "SA", tone: "blue" as const };

export const contactNotes: Record<string, ContactNote[]> = {
  "c-ali": [
    {
      text: "Discussed the updated support workflow. Follow up next week with the revised onboarding steps.",
      author: sara,
      ago: "2 hours ago",
      date: "12 Apr 2026",
      pinned: true,
    },
    {
      text: "Discussed the updated support workflow. Follow up next week with the revised onboarding steps.",
      author: sara,
      ago: "2 hours ago",
      date: "12 Apr 2026",
    },
  ],
  "c-noura": [
    {
      text: "Prefers a phone call about refunds.",
      author: sara,
      ago: "2 hours ago",
      date: "12 Apr 2026",
    },
  ],
};

export const contactActivity: Record<string, ContactActivity[]> = {
  "c-ali": [
    { text: "WhatsApp conversation opened", meta: "2 hours ago · Sara Nasser", tone: "brand" },
    { text: "Voice call completed", meta: "Yesterday · 04:18 duration", tone: "ai" },
  ],
};
