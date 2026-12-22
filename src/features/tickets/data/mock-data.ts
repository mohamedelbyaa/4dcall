import { changeTicket, newTicket, replied } from "../lib/tickets";
import type {
  Requester,
  Ticket,
  TicketAgent,
  TicketCategory,
  TicketChange,
  TicketInput,
  TicketViewer,
} from "../lib/types";

// Mock data in the shape of the Demo file (Flow 07 and Ticket settings). Read only by services/.

export const timeZone = "Asia/Riyadh";

/** The signed-in admin of the shell's avatar (LA). Change the role to see the other scopes. */
export const viewer: TicketViewer = {
  id: "layla",
  name: "Layla Alharbi",
  team: "Customer Care",
  role: "admin",
};

export const categories: TicketCategory[] = [
  { id: "billing", name: "Billing", team: "Billing" },
  { id: "delivery", name: "Delivery", team: "Customer Care" },
  { id: "technical", name: "Technical issue", team: "Support & Operations" },
  { id: "access", name: "Account and access", team: "Support & Operations" },
  { id: "complaint", name: "Complaint", team: "VIP" },
  { id: "other", name: "Other", team: "Customer Care" },
];

const ali: Requester = {
  conversationId: "c-ali",
  name: "Ali Abdul Ghaffar",
  company: "Nafeth Safqa",
  role: "",
  phone: "+966559876543",
  email: "",
  channels: ["call", "whatsapp", "instagram", "messenger"],
};

type Seed = [
  id: number,
  /** Id in the contacts mock data, or the customer who isn't saved there. */
  requester: string | Requester,
  subject: string,
  description: string,
  input: Pick<TicketInput, "categoryId" | "priority" | "channel" | "assigneeId"> &
    Partial<Pick<TicketInput, "source">>,
  hoursAgo: number,
  /** What happened since, with how many hours ago. */
  steps?: [hoursAgo: number, change: TicketChange | "replied"][],
];

const seeds: Seed[] = [
  [
    1042,
    ali,
    "Refund not received after 5 days",
    "The customer returned the order on Sunday and was told the refund takes two days. It has been five days.",
    { categoryId: "billing", priority: "high", channel: "whatsapp", assigneeId: "sara" },
    5,
    [
      [4.5, "replied"],
      [4.4, { status: "inProgress" }],
    ],
  ],
  [
    1039,
    ali,
    "Payment link opens a blank page",
    "The payment link sent on WhatsApp opens a blank page on the customer's phone.",
    { categoryId: "technical", priority: "normal", channel: "whatsapp", assigneeId: "omar-k" },
    96,
    [
      [95, "replied"],
      [80, { status: "resolved" }],
    ],
  ],
  [
    1051,
    "ct-1",
    "Confirm the refund status",
    "The customer asked for the status of her refund and prefers a phone call.",
    { categoryId: "billing", priority: "normal", channel: "call", assigneeId: "omar-k" },
    3.4,
  ],
  [
    1053,
    "ct-2",
    "Account activation is stuck",
    "The activation code is accepted, then the page goes back to the first step.",
    { categoryId: "access", priority: "urgent", channel: "call", assigneeId: null },
    1.6,
  ],
  [
    1048,
    "ct-3",
    "Webhook stops after 100 events",
    "Order events stop reaching the customer's system after about 100 events a day.",
    { categoryId: "technical", priority: "high", channel: "whatsapp", assigneeId: "sara" },
    11,
    [
      [10, "replied"],
      [9, { status: "inProgress" }],
    ],
  ],
  [
    1047,
    "ct-4",
    "Updated proposal with the new prices",
    "The customer wants last month's proposal again, with the 2027 prices.",
    { categoryId: "other", priority: "low", channel: "whatsapp", assigneeId: "layla" },
    20,
    [
      [18, "replied"],
      [18, { status: "waiting" }],
    ],
  ],
  [
    1052,
    "ct-5",
    "Change the delivery address",
    "The order is on its way to the old address in Al Malaz. The new one is in Al Yasmin.",
    { categoryId: "delivery", priority: "normal", channel: "instagram", assigneeId: "omar-a" },
    2,
    [
      [1.5, "replied"],
      [1.4, { status: "open" }],
    ],
  ],
  [
    1050,
    "ct-9",
    "تأخر استلام الفاتورة الشهرية",
    "لم تصل فاتورة نوفمبر إلى البريد المسجل، والعميلة تحتاجها لإغلاق الحسابات.",
    { categoryId: "billing", priority: "normal", channel: "whatsapp", assigneeId: "omar-k" },
    7,
    [
      [6, "replied"],
      [6, { status: "waiting" }],
    ],
  ],
  [
    1045,
    "ct-10",
    "طلب شحنة ناقصة صنفين",
    "وصلت الشحنة وينقصها صنفان من الطلب، والعميل يريد إرسالهما قبل نهاية الأسبوع.",
    { categoryId: "delivery", priority: "high", channel: "whatsapp", assigneeId: "omar-a" },
    14,
    [
      [13, "replied"],
      [12, { status: "inProgress" }],
    ],
  ],
  [
    1054,
    "ct-14",
    "Two drivers can't sign in",
    "Two drivers get “account locked” since this morning.",
    { categoryId: "access", priority: "high", channel: "whatsapp", assigneeId: null },
    0.7,
  ],
  [
    1049,
    "ct-18",
    "Quarterly review of the support plan",
    "Prepare the usage numbers before the meeting on the support plan.",
    {
      categoryId: "other",
      priority: "low",
      channel: "call",
      assigneeId: "mona",
      source: "standalone",
    },
    9,
    [
      [8, "replied"],
      [8, { status: "open" }],
    ],
  ],
  [
    1046,
    "ct-18",
    "Call quality on the outbound line",
    "Outbound calls from the Riyadh branch cut out after a minute.",
    { categoryId: "complaint", priority: "urgent", channel: "call", assigneeId: "mona" },
    8,
    [
      [7.5, "replied"],
      [7, { status: "inProgress" }],
    ],
  ],
  [
    1044,
    "ct-15",
    "Reminder messages arrive twice",
    "Patients get the appointment reminder twice on WhatsApp.",
    { categoryId: "technical", priority: "normal", channel: "whatsapp", assigneeId: "sara" },
    30,
    [
      [28, "replied"],
      [10, { status: "resolved" }],
    ],
  ],
  [
    1040,
    "ct-20",
    "Copy of the October invoice",
    "The branch needs a copy of the October invoice with the tax number.",
    {
      categoryId: "billing",
      priority: "low",
      channel: "call",
      assigneeId: "huda",
      source: "standalone",
    },
    120,
    [
      [100, "replied"],
      [96, { status: "resolved" }],
      [24, { status: "closed" }],
    ],
  ],
];

const HOUR = 3_600_000;

/** The tickets as they are at `now`: the mock clocks always run. Contacts come from their module. */
export function ticketsAt(now: number, contacts: Requester[], agents: TicketAgent[]): Ticket[] {
  const nameOf = (id: string | null) => agents.find((a) => a.id === id)?.name ?? viewer.name;
  return seeds.flatMap(([number, from, subject, description, input, hoursAgo, steps = []]) => {
    const requester = typeof from === "string" ? contacts.find((c) => c.contactId === from) : from;
    if (!requester) return [];
    const at = (hours: number) => ({ by: nameOf(input.assigneeId), now: now - hours * HOUR });
    const created = newTicket(
      `INC-${number}`,
      { source: "conversation", status: "new", ...input, subject, description, requester },
      { agents, categories },
      at(hoursAgo),
    );
    return [
      steps.reduce(
        (t, [hours, step]) =>
          step === "replied" ? replied(t, at(hours)) : changeTicket(t, step, agents, at(hours)),
        created,
      ),
    ];
  });
}
