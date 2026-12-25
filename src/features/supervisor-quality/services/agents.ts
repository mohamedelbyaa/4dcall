import { invitePerson } from "@/features/organization";
import { addAgents, toE164 } from "@/features/voice-telephony";
import { withSaved } from "@/lib/list";
import { defaultRouting, details as serverDetails, FIRST_FREE_EXT } from "../data/agents";
import { useAgentsStore } from "../lib/store";
import type { AgentDetails, AgentDraft, Routing, Skill } from "../lib/types";

// Stand-in for the agents API (writes). Changes stay in this browser session. The real calls check
// the role again, validate, and write the audit log.

const store = useAgentsStore;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const all = () => withSaved(serverDetails, store.getState().details);
const save = (list: AgentDetails[]) =>
  store.setState((s) => ({
    details: { ...s.details, ...Object.fromEntries(list.map((d) => [d.id, d])) },
  }));

export async function updateRouting(id: string, patch: Partial<Routing>) {
  await wait(500);
  save(
    all()
      .filter((d) => d.id === id)
      .map((d) => ({ ...d, routing: { ...d.routing, ...patch } })),
  );
}

/** Adds the skill, or sets its level where the agent already has it. */
export async function setSkill(ids: string[], skill: Pick<Skill, "name" | "level">, by: string) {
  await wait(500);
  const next: Skill = { ...skill, setBy: by, since: new Date().toISOString() };
  save(
    all()
      .filter((d) => ids.includes(d.id))
      .map((d) => {
        const { skills } = d.routing;
        const known = skills.some((s) => s.name === skill.name);
        return {
          ...d,
          routing: {
            ...d.routing,
            skills: known
              ? skills.map((s) => (s.name === skill.name ? next : s))
              : [...skills, next],
          },
        };
      }),
  );
}

export const emptyDraft = (team: string): AgentDraft => ({
  name: "",
  publicName: "",
  email: "",
  mobile: "",
  jobTitle: "",
  role: "agent",
  team,
  routing: defaultRouting,
  queueIds: [],
  workplaces: ["browser", "mobile"],
});

/** The next free extension of the pool. The server picks it for good when the invite is sent. */
export const nextExtension = () => {
  const used = all().map((d) => Number(d.ext));
  return String(Math.max(FIRST_FREE_EXT - 1, ...used) + 1);
};

export const saveDraft = (draft: AgentDraft | null) => store.setState({ draft });

/** Sends the invite, takes the seat, and puts the agent in the queues. */
export async function addAgent(draft: AgentDraft) {
  const ext = nextExtension();
  const result = await invitePerson({
    name: draft.name,
    email: draft.email,
    role: draft.role,
    team: draft.role === "admin" ? null : draft.team,
  });
  if (!result.ok) return result;
  const { person } = result;
  save([
    {
      id: person.id,
      ext,
      jobTitle: draft.jobTitle.trim(),
      publicName: draft.publicName.trim() || undefined,
      mobile: toE164(draft.mobile) ?? undefined,
      routing: draft.routing,
      workplaces: draft.workplaces,
      csat: null,
      openTickets: 0,
      statusFor: 0,
    },
  ]);
  if (draft.queueIds.length) await addAgents(draft.queueIds, [person.id]);
  saveDraft(null);
  return result;
}
