import type {
  AudioDevice,
  CallInfo,
  CallerLine,
  Party,
  RecentCall,
  TransferTarget,
  Voicemail,
} from "../lib/types";

/**
 * Softphone mock data. Names and numbers follow the Figma Demo file
 * (Softphone v2, 665:3294). Replaced by the provider + API later (D-007).
 */

export const callerLines: CallerLine[] = [
  { id: "main", label: "Main line", phone: "+966115201856" },
  { id: "sales", label: "Sales", phone: "+966115201860" },
  { id: "support", label: "Support", phone: "+966115201870" },
];

export const parties = {
  mohammed: {
    id: "c-mohammed",
    name: "Mohammed Alqahtani",
    initials: "MA",
    phone: "+966559876543",
    vip: true,
    label: "Mobile",
  },
  mohammedWork: {
    id: "c-mohammed-work",
    name: "Mohammed Alqahtani",
    initials: "MA",
    phone: "+966114032290",
    label: "Work",
  },
  mohammedShehri: {
    id: "c-mohammed-shehri",
    name: "Mohammed Al Shehri",
    initials: "MS",
    phone: "+966507712045",
    label: "Mobile",
  },
  mohanad: {
    id: "c-mohanad",
    name: "Mohanad Hassan",
    initials: "MH",
    phone: "+966543301188",
    label: "Riyadh Retail",
  },
  unknown: { id: "c-unknown", initials: "?", phone: "+966554182207" },
  nawaf: { id: "c-nawaf", name: "Nawaf Al Otaibi", initials: "NA", phone: "+966552104471" },
  hessa: { id: "c-hessa", name: "Hessa Al Dosari", initials: "HD", phone: "+966553118820" },
  billing: { id: "t-billing", name: "Billing team", initials: "BT", phone: "204" },
} satisfies Record<string, Party>;

/** Contacts the new-call search looks through. */
export const contacts: Party[] = [
  parties.mohammed,
  parties.mohammedWork,
  parties.mohammedShehri,
  parties.mohanad,
  parties.nawaf,
  parties.hessa,
];

export const recentCalls: RecentCall[] = [
  { id: "r1", party: parties.mohammed, kind: "outgoing", durationSec: 252, at: "10:52" },
  { id: "r2", party: parties.unknown, kind: "missed", at: "10:41" },
  { id: "r3", party: parties.nawaf, kind: "voicemail", durationSec: 38, at: "09:58" },
  { id: "r4", party: parties.hessa, kind: "incoming", durationSec: 125, at: "Yesterday" },
  { id: "r5", party: parties.billing, kind: "internal", at: "", ext: "204" },
];

export const transferTargets: TransferTarget[] = [
  { id: "a-omar", name: "Omar Khalid", initials: "OK", kind: "agent", available: true, count: 3 },
  { id: "a-layla", name: "Layla Hassan", initials: "LH", kind: "agent", available: false },
  {
    id: "t-billing",
    name: "Billing team",
    initials: "BT",
    kind: "team",
    available: true,
    count: 2,
  },
];

export const audioDevices = {
  microphones: [
    { id: "jabra-in", label: "Jabra Evolve2 40 (USB)" },
    { id: "mac-mic", label: "MacBook Pro Microphone" },
  ] satisfies AudioDevice[],
  speakers: [
    { id: "jabra-out", label: "Jabra Evolve2 40 (USB)" },
    { id: "mac-speakers", label: "MacBook Pro Speakers" },
  ] satisfies AudioDevice[],
  ringtone: [
    { id: "laptop", label: "Laptop speakers" },
    { id: "headset", label: "Headset" },
    { id: "both", label: "Headset and laptop" },
  ] satisfies AudioDevice[],
};

/** Inbound queue call used by the demo "Incoming call" scenario. */
export const incomingCall: CallInfo = {
  id: "call-in-1",
  direction: "inbound",
  party: parties.mohammed,
  queue: "Support",
  lineId: "support",
  waitedSec: 42,
  lastActivity: "WhatsApp 2 h ago",
  ticketId: "INC-1042",
  recording: true,
  transcriptLanguage: "Arabic (Saudi)",
};

export const voicemail: Voicemail = {
  id: "vm-1",
  party: { id: "c-vm", initials: "?", phone: "+966552104471" },
  queue: "Support",
  durationSec: 38,
  at: "10:21",
  transcript: "Hello, I want to follow up on refund request 4418…",
};

/** Outbound call to a party, from a caller line. */
export function outboundCall(party: Party, lineId: string): CallInfo {
  return {
    id: `call-out-${party.id}-${lineId}`,
    direction: "outbound",
    party,
    lineId,
    recording: true,
    transcriptLanguage: "Arabic (Saudi)",
  };
}
