import type {
  AvailableNumber,
  CallFlow,
  City,
  NumbersAccess,
  NumberType,
  PhoneNumber,
} from "../lib/numbers";

// Mock data in the shape of the Demo file (627:48364). Read only by services/.

export const numbersAccess: NumbersAccess = "manage";
export const timeZone = "Asia/Riyadh";

export const flows: CallFlow[] = [
  { id: "fl-main", name: "Main support", rings: "Support · AR" },
  { id: "fl-riyadh", name: "Riyadh branch", rings: "Riyadh team" },
  { id: "fl-sales", name: "Sales", rings: "Sales · voice" },
  { id: "fl-jeddah", name: "Jeddah branch", rings: "Jeddah team" },
  { id: "fl-hours", name: "After hours", rings: null },
  { id: "fl-dammam", name: "Dammam branch", rings: "Key accounts" },
];

const number = (
  phone: string,
  type: NumberType,
  city: City | null,
  flowId: string | null,
  callsToday: number,
  missedToday: number,
  addedAt: string | null,
  more?: Partial<PhoneNumber>,
): PhoneNumber => ({
  id: `num-${phone.slice(1)}`,
  phone,
  type,
  city,
  flowId,
  recording: true,
  paused: false,
  porting: false,
  callsToday,
  missedToday,
  addedAt,
  ...more,
});

export const numbers: PhoneNumber[] = [
  number("+966920012345", "unified", null, "fl-main", 412, 3, "2026-03-12"),
  number("+966112345678", "local", "riyadh", "fl-riyadh", 86, 1, "2026-03-12"),
  number("+9668001234567", "tollFree", null, "fl-sales", 61, 2, "2026-04-20", { recording: false }),
  number("+966123456789", "local", "jeddah", "fl-jeddah", 44, 0, "2026-04-02"),
  number("+966551234567", "mobile", null, "fl-hours", 23, 1, "2026-05-05"),
  number("+966134567890", "local", "dammam", "fl-dammam", 9, 0, "2026-06-11", { paused: true }),
  number("+966920098765", "unified", null, null, 0, 0, "2026-11-01", { recording: false }),
  number("+966920044556", "unified", null, null, 0, 0, null, { porting: true, recording: false }),
];

// Prices from the design's review step (2048:40081): 9200 = SAR 350, local = SAR 120 a month.
const unified = ["31", "32", "47", "68"].map((end): AvailableNumber => ({
  phone: `+966920077${end}1`,
  type: "unified",
  city: null,
  price: 350,
}));
const local = (city: City, code: string) =>
  ["2087740", "2087741", "2093365", "2118802"].map((rest): AvailableNumber => ({
    phone: `+966${code}${rest}`,
    type: "local",
    city,
    price: 120,
  }));

export const availableNumbers: AvailableNumber[] = [
  ...unified,
  ...local("riyadh", "11"),
  ...local("jeddah", "12"),
  ...local("dammam", "13"),
];
