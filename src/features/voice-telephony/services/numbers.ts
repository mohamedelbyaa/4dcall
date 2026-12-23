import { callFlows } from "../data/flows";
import { availableNumbers, numbers as serverNumbers } from "../data/numbers";
import { withSaved } from "@/lib/list";
import type { AvailableNumber, BuyResult, NumberPatch, PhoneNumber } from "../lib/numbers";
import { useVoiceStore } from "../lib/voice-store";

// Stand-in for the numbers API (writes). Changes stay in this browser session and nothing is
// bought. The real calls check the role again, validate the input, and write the audit log.

const store = useVoiceStore;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const ownNumbers = () => {
  const { numbers, released } = store.getState();
  return withSaved(serverNumbers, numbers).filter((n) => !released.includes(n.id));
};
const save = (list: PhoneNumber[]) =>
  store.setState((s) => ({
    numbers: { ...s.numbers, ...Object.fromEntries(list.map((n) => [n.id, n])) },
  }));

/** Changes several numbers at once. A number that is still porting stays as it is. */
export async function updateNumbers(ids: string[], patch: NumberPatch) {
  await wait(500);
  const flows = withSaved(callFlows, store.getState().flows);
  if (patch.flowId && !flows.some((f) => f.id === patch.flowId && f.published))
    throw new Error("Unknown flow");
  const changed = ownNumbers().filter((n) => ids.includes(n.id) && !n.porting);
  save(changed.map((n) => ({ ...n, ...patch })));
}

/** Gives the numbers back to the provider. */
export async function releaseNumbers(ids: string[]) {
  await wait(500);
  store.setState((s) => ({ released: [...s.released, ...ids] }));
}

export async function getAvailableNumbers(): Promise<AvailableNumber[]> {
  await wait(500);
  const own = new Set(ownNumbers().map((n) => n.phone));
  return availableNumbers.filter((n) => !own.has(n.phone));
}

/** The number can be gone by the time the admin confirms. */
export async function buyNumber(phone: string, flowId: string | null): Promise<BuyResult> {
  await wait(500);
  const offer = (await getAvailableNumbers()).find((n) => n.phone === phone);
  if (!offer) return { ok: false, reason: "taken" };
  const number: PhoneNumber = {
    id: `num-${crypto.randomUUID()}`,
    phone,
    type: offer.type,
    city: offer.city,
    flowId,
    recording: false,
    paused: false,
    porting: false,
    callsToday: 0,
    missedToday: 0,
    addedAt: new Date().toISOString(),
  };
  save([number]);
  return { ok: true, number };
}
