export const signUpSteps = [
  "welcome",
  "identity",
  "mobile",
  "code",
  "password",
  "company",
  "questions",
  "first",
] as const;
export type SignUpStep = (typeof signUpSteps)[number];

export const companyUses = ["line", "whatsapp", "replace", "other"] as const;
export const teamSizes = ["1–5", "6–20", "21–50", "50+"] as const;
export const customerChannels = ["phone", "whatsapp", "webchat", "email", "instagram"] as const;
export const goals = ["missed", "inbox", "team"] as const;
export const firstSetups = ["voice", "whatsapp", "ai"] as const;
export type FirstSetup = (typeof firstSetups)[number];

export interface SignUpAnswers {
  use: (typeof companyUses)[number] | "";
  size: (typeof teamSizes)[number] | "";
  channels: (typeof customerChannels)[number][];
  goal: (typeof goals)[number] | "";
  /** In the order they were picked: the first is where setup starts. */
  first: FirstSetup[];
}

export interface SignUpDraft {
  step: SignUpStep;
  email: string;
  fullName: string;
  /** E.164. */
  mobile: string;
  answers: SignUpAnswers;
}

export const emptySignUp: SignUpDraft = {
  step: "welcome",
  email: "",
  fullName: "",
  mobile: "",
  answers: { use: "", size: "", channels: [], goal: "", first: [] },
};

export const nextStep = (step: SignUpStep): SignUpStep =>
  signUpSteps[Math.min(signUpSteps.indexOf(step) + 1, signUpSteps.length - 1)];

/** The step before. A used code is not asked for twice, so after it "back" goes to the mobile. */
export function previousStep(step: SignUpStep): SignUpStep {
  if (step === "password") return "mobile";
  return signUpSteps[Math.max(signUpSteps.indexOf(step) - 1, 0)];
}

/** Adds to the end or takes out. */
export const toggle = <T>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

const setupPage: Record<FirstSetup, string> = {
  voice: "/channels/numbers",
  whatsapp: "/channels/add",
  ai: "/automation",
};

/** Where the app opens after signing up. */
export const landingPage = (first: FirstSetup[]): string =>
  first.length ? setupPage[first[0]] : "/home";
