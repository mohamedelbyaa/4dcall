import type { Message } from "@/features/chat-center";
import type { BlockRecord, ContactRecord, ContactsAccess, Stage } from "../lib/types";

// Mock data in the shape of the Demo file (MOD-05). Read only by services/.
// The first four are the customers of the Chat center's mock conversations.

export const timeZone = "Asia/Riyadh";

/** The signed-in admin of the shell's avatar (LA). */
export const currentUser = "Layla Alharbi";

export const access: ContactsAccess = { view: true, block: true, delete: true, transfer: true };

type Seed = [
  name: string,
  role: string,
  company: string,
  phone: string | null,
  stage: Stage,
  interactions: number,
  creator: string,
  createdAt: string,
  more?: Partial<ContactRecord>,
];

const layla = "Layla Alharbi";
const omar = "Omar Khalid";
const sara = "Sara Al-Qahtani";
const byImport = "Reem Alotaibi";

const seeds: Seed[] = [
  [
    "Noura Alqahtani",
    "Customer Experience Manager",
    "Riyadh Retail Co.",
    "+966552041187",
    "activeCustomer",
    42,
    layla,
    "2025-02-12",
    {
      conversationId: "c-noura",
      tags: ["Priority", "Returning"],
      address: "Olaya District, Riyadh",
      segment: "Enterprise",
      accounts: { whatsapp: "+966552041187", instagram: "@noura.alq" },
    },
  ],
  [
    "Khalid Yasser",
    "Business Owner",
    "Independent",
    "+966501234567",
    "new",
    3,
    sara,
    "2026-11-28",
    { conversationId: "c-khalid", accounts: { whatsapp: "+966501234567" } },
  ],
  [
    "Ahmad Altaisani",
    "Operations Lead",
    "MaridTech",
    "+966532221100",
    "returning",
    18,
    omar,
    "2025-08-03",
    {
      conversationId: "c-ahmad",
      tags: ["Returning"],
      accounts: { whatsapp: "+966532221100", instagram: "@ahmad" },
    },
  ],
  [
    "Mazin Ashmawi",
    "Managing Partner",
    "Mimarwise",
    "+966541112233",
    "proposal",
    27,
    layla,
    "2026-01-19",
    {
      conversationId: "c-mazin",
      tags: ["VIP"],
      segment: "Enterprise",
      accounts: { whatsapp: "+966541112233" },
    },
  ],
  [
    "Maha Alotaibi",
    "Business Owner",
    "Independent",
    "+966553107742",
    "returning",
    31,
    layla,
    "2025-05-22",
    { tags: ["Returning"], accounts: { whatsapp: "+966553107742", instagram: "@maha.designs" } },
  ],
  [
    "Abdullah Alqahtani",
    "Procurement Manager",
    "Madar Logistics",
    "+966552148830",
    "salesLead",
    6,
    omar,
    "2026-10-04",
    { accounts: { whatsapp: "+966552148830" } },
  ],
  [
    "Hessa Aldosari",
    "Office Manager",
    "Elm Systems",
    "+966507710042",
    "qualified",
    9,
    sara,
    "2026-07-15",
  ],
  [
    "Faris Almutairi",
    "Purchasing Officer",
    "Tamkeen Supplies",
    "+966548182290",
    "new",
    2,
    byImport,
    "2026-10-11",
  ],
  [
    "نورة القحطاني",
    "مديرة تجربة العملاء",
    "مؤسسة ركن الضيافة",
    "+966555820316",
    "activeCustomer",
    24,
    sara,
    "2025-11-09",
    { tags: ["VIP"], address: "حي الياسمين، الرياض", accounts: { whatsapp: "+966555820316" } },
  ],
  [
    "عبدالعزيز الشمري",
    "مدير المشتريات",
    "شركة مدار اللوجستية",
    "+966506643218",
    "proposal",
    12,
    omar,
    "2026-04-02",
    { accounts: { whatsapp: "+966506643218" } },
  ],
  [
    "Reem Alharbi",
    "Marketing Lead",
    "Riyadh Retail Co.",
    "+966544019873",
    "activation",
    15,
    layla,
    "2026-06-30",
    { tags: ["Newsletter"], accounts: { whatsapp: "+966544019873", instagram: "@reem.h" } },
  ],
  [
    "Yousef Alghamdi",
    "IT Manager",
    "Elm Systems",
    "+966138456600",
    "qualified",
    7,
    byImport,
    "2026-08-18",
    { address: "King Fahd Road, Dammam" },
  ],
  [
    "Lina Haddad",
    "Founder",
    "Bloom Studio",
    null,
    "salesLead",
    4,
    sara,
    "2026-11-02",
    { email: "lina@bloomstudio.example", accounts: { instagram: "@bloom.studio" } },
  ],
  [
    "Salman Alzahrani",
    "Fleet Supervisor",
    "Madar Logistics",
    "+966591127460",
    "activeCustomer",
    38,
    omar,
    "2025-03-27",
    { tags: ["Priority"], segment: "Enterprise", accounts: { whatsapp: "+966591127460" } },
  ],
  [
    "Dana Alsubaie",
    "Clinic Manager",
    "Shifa Dental",
    "+966566302915",
    "returning",
    21,
    layla,
    "2025-09-14",
    { tags: ["Returning"], accounts: { whatsapp: "+966566302915", messenger: "Dana Alsubaie" } },
  ],
  [
    "Majed Alanazi",
    "Accountant",
    "Tamkeen Supplies",
    "+966537749021",
    "new",
    1,
    byImport,
    "2026-12-01",
  ],
  [
    "هند العتيبي",
    "صاحبة متجر",
    "متجر هند",
    "+966558094471",
    "activation",
    11,
    sara,
    "2026-09-08",
    { accounts: { whatsapp: "+966558094471", instagram: "@hind.store" } },
  ],
  [
    "Turki Alshehri",
    "Head of Sales",
    "MaridTech",
    "+966503316688",
    "priority",
    46,
    layla,
    "2025-01-20",
    { tags: ["VIP", "Priority"], segment: "Enterprise", accounts: { whatsapp: "+966503316688" } },
  ],
  [
    "Aisha Bakr",
    "Project Coordinator",
    "Mimarwise",
    "+966549920137",
    "proposal",
    8,
    omar,
    "2026-05-11",
    { accounts: { whatsapp: "+966549920137" } },
  ],
  [
    "Fahad Aldossary",
    "Branch Manager",
    "Riyadh Retail Co.",
    "+966114602200",
    "activeCustomer",
    29,
    layla,
    "2025-06-05",
    { address: "Al Malaz, Riyadh", segment: "Enterprise" },
  ],
  [
    "Mona Salem",
    "HR Specialist",
    "Shifa Dental",
    "+966562218045",
    "qualified",
    5,
    byImport,
    "2026-08-18",
  ],
  [
    "Omar Farouk",
    "Restaurant Owner",
    "Independent",
    "+201001234567",
    "salesLead",
    3,
    sara,
    "2026-11-17",
    { address: "Nasr City, Cairo", accounts: { whatsapp: "+201001234567" } },
  ],
  [
    "بدر الحربي",
    "مدير الفرع",
    "مؤسسة ركن الضيافة",
    "+966595508812",
    "returning",
    17,
    omar,
    "2025-12-21",
    { tags: ["Returning"], accounts: { whatsapp: "+966595508812" } },
  ],
  [
    "Sahar Nasser",
    "Buyer",
    "Bloom Studio",
    "+966533470096",
    "new",
    2,
    layla,
    "2026-12-06",
    { accounts: { instagram: "@sahar.n" } },
  ],
  [
    "Ibrahim Alrashid",
    "Facilities Manager",
    "Elm Systems",
    "+966508861734",
    "activation",
    13,
    byImport,
    "2026-08-18",
    { accounts: { whatsapp: "+966508861734" } },
  ],
  [
    "Ghada Alotaibi",
    "Event Planner",
    "Independent",
    "+966557204583",
    "priority",
    33,
    sara,
    "2025-10-30",
    {
      tags: ["VIP"],
      accounts: {
        whatsapp: "+966557204583",
        instagram: "@ghada.events",
        messenger: "Ghada Events",
      },
    },
  ],
];

const domains: Record<string, string> = {
  "شركة مدار اللوجستية": "madarlogistics.example",
  "مؤسسة ركن الضيافة": "rukn.example",
  "متجر هند": "hindstore.example",
};

export const contacts: ContactRecord[] = seeds.map(
  ([name, role, company, phone, stage, interactions, creator, createdAt, more], i) => {
    const id = `ct-${i + 1}`;
    const user = name.split(" ")[0].toLowerCase();
    const domain = domains[company] ?? `${company.toLowerCase().replace(/[^a-z]/g, "")}.example`;
    return {
      id,
      name,
      role,
      company,
      phone,
      email: `${/^[a-z]+$/.test(user) ? user : "contact"}@${domain}`,
      address: "",
      stage,
      tags: [],
      creator,
      createdAt: `${createdAt}T09:00:00+03:00`,
      segment: "",
      accounts: {},
      interactions,
      ...more,
    };
  },
);

export const blocks: BlockRecord[] = [
  {
    id: "bl-1",
    contactId: "ct-6",
    phone: "+966552148830",
    reason: "spam",
    onCall: "reject",
    blockedBy: layla,
    blockedAt: "2026-11-29T11:20:00+03:00",
    expiresAt: null,
  },
  {
    id: "bl-2",
    contactId: "ct-7",
    phone: "+966507710042",
    reason: "abusive",
    onCall: "message",
    blockedBy: byImport,
    blockedAt: "2026-12-14T15:05:00+03:00",
    expiresAt: "2027-01-13T15:05:00+03:00",
  },
  {
    id: "bl-3",
    contactId: null,
    phone: "+966114009921",
    reason: "wrongNumber",
    onCall: "reject",
    blockedBy: sara,
    blockedAt: "2026-11-14T10:41:00+03:00",
    expiresAt: null,
  },
  {
    id: "bl-4",
    contactId: null,
    phone: "+966593001188",
    reason: "spam",
    onCall: "reject",
    blockedBy: sara,
    blockedAt: "2026-11-02T09:12:00+03:00",
    expiresAt: null,
  },
  {
    id: "bl-5",
    contactId: "ct-8",
    phone: "+966548182290",
    reason: "other",
    onCall: "reject",
    blockedBy: omar,
    blockedAt: "2026-12-10T13:30:00+03:00",
    expiresAt: "2027-02-08T13:30:00+03:00",
  },
];

/** A short thread for the contacts that aren't in the Chat center's mock conversations. */
export function threadOf(c: ContactRecord): Message[] {
  if (c.interactions === 0) return [];
  const arabic = /\p{Script=Arabic}/u.test(c.name);
  const channel = (["whatsapp", "instagram", "messenger"] as const).find((ch) => c.accounts[ch]);
  return [
    { id: "d1", kind: "day", label: "Yesterday", labelKey: "yesterday" },
    channel
      ? {
          id: "m1",
          kind: "in",
          channel,
          time: "10:12",
          text: arabic ? "السلام عليكم، متى يصل طلبي؟" : "Hello, when will my order arrive?",
        }
      : {
          id: "m1",
          kind: "call",
          direction: "in",
          duration: "02:14",
          progress: 0,
          time: "10:12",
          summary: arabic
            ? "سأل العميل عن حالة طلبه، ووعده الموظف بالرد خلال اليوم."
            : "Customer asked about their order. The agent promised an update the same day.",
        },
  ];
}
