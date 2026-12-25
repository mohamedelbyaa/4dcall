"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { TickCircle } from "@/components/icons";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogError } from "@/components/shared/dialog-parts";
import { FactRow } from "@/components/shared/fact-row";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { isEmail, seatsUsed } from "@/features/organization";
import { toE164 } from "@/features/voice-telephony";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useAgents, useAgentsHref } from "../../hooks/use-agents";
import { draftProblems } from "../../lib/agents";
import { useAgentsStore } from "../../lib/store";
import { agentChannels, type AgentDraft, type AgentsData } from "../../lib/types";
import { addAgent, emptyDraft, nextExtension, saveDraft } from "../../services/agents";
import { AccessStep } from "./access-step";
import { DetailsStep } from "./details-step";
import { ReviewStep } from "./review-step";
import { RoutingStep } from "./routing-step";

const steps = ["details", "access", "routing", "review"] as const;
export type Step = (typeof steps)[number];

const action = "h-10 rounded-xl px-4";

/** 17.2 Add agent (Figma 628:62666 – 628:63248). Only an Owner or Admin invites people. */
export function AddAgentPage({ data }: { data: AgentsData }) {
  const t = useTranslations("Agents.add");
  if (data.access !== "manage")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <AddAgent data={data} />;
}

function AddAgent({ data }: { data: Exclude<AgentsData, { access: "none" }> }) {
  const t = useTranslations("Agents.add");
  const all = useTranslations("Agents");
  const role = useTranslations("Organization.roles.names");
  const common = useTranslations("Common");
  const router = useRouter();
  const listHref = useAgentsHref();
  const { people, queues } = useAgents(data);
  const [draft, setDraft] = useState<AgentDraft>(
    () => useAgentsStore.getState().draft ?? emptyDraft(data.teams[0] ?? ""),
  );
  const [step, setStep] = useState<Step>("details");
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "failed" | "noSeats">("idle");
  const [takenEmail, setTakenEmail] = useState<string | null>(null);
  const [extension] = useState(nextExtension);

  const seatsLeft = data.seats - seatsUsed(people);
  const isAgent = draft.role === "agent";
  // Only agents take calls and chats, so the others skip step 3.
  const shown = steps.filter((s) => s !== "routing" || isAgent);
  const index = shown.indexOf(step);
  const problems = draftProblems(draft, {
    email: isEmail(draft.email),
    mobile: toE164(draft.mobile) !== null,
  });
  const emailTaken =
    takenEmail === draft.email ||
    people.some((p) => p.email.toLowerCase() === draft.email.trim().toLowerCase());
  const stepOk = (s: Step) =>
    s === "details"
      ? problems.details.length === 0 && !emailTaken
      : s === "routing"
        ? problems.routing.length === 0
        : true;
  /** A step opens once all the ones before it are filled in. */
  const canOpen = (i: number) => shown.slice(0, i).every(stepOk);

  const open = (s: Step) => {
    setChecked(false);
    setStep(s);
    window.scrollTo?.({ top: 0 });
  };
  const change = (patch: Partial<AgentDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setState("idle");
  };

  const goOn = async () => {
    if (!stepOk(step)) return setChecked(true);
    if (step !== "review") return open(shown[index + 1]);
    setState("busy");
    try {
      const result = await addAgent(draft);
      if (!result.ok) {
        if (result.reason === "noSeats") return setState("noSeats");
        setTakenEmail(draft.email);
        setState("idle");
        return open("details");
      }
      toast.custom(() => <ActionToast title={t("done")} body={result.person.email} />);
      router.push(isAgent ? `/agents/${result.person.id}` : listHref);
    } catch {
      setState("failed");
    }
  };

  const markDetails = checked ? problems.details : [];
  const full = isAgent && seatsLeft <= 0;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <>
            <Button asChild variant="outline" className={action}>
              <Link href={listHref}>{common("cancel")}</Link>
            </Button>
            <Button
              variant="outline"
              className={action}
              onClick={() => {
                saveDraft(draft);
                toast.custom(() => <ActionToast title={t("draftSaved")} />);
                router.push(listHref);
              }}
            >
              {t("saveDraft")}
            </Button>
          </>
        }
      />
      <ol aria-label={t("stepsLabel")} className="flex flex-wrap gap-1">
        {shown.map((s, i) => {
          const current = s === step;
          return (
            <li key={s}>
              <button
                type="button"
                disabled={!canOpen(i)}
                aria-current={current ? "step" : undefined}
                onClick={() => open(s)}
                className={cn(
                  "flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:text-text-subtle",
                  current
                    ? "bg-surface text-text-strong"
                    : "text-text-muted hover:text-text-strong",
                )}
              >
                {t("step", { number: i + 1, name: t(`steps.${s}`) })}
                {i < index && <TickCircle className="size-4 text-positive" />}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {step === "details" && (
            <DetailsStep
              draft={draft}
              problems={markDetails}
              emailTaken={emailTaken && isEmail(draft.email)}
              teams={data.teams}
              viewerName={data.viewer.name}
              now={data.now}
              onChange={change}
            />
          )}
          {step === "access" && <AccessStep draft={draft} onChange={change} />}
          {step === "routing" && (
            <RoutingStep
              draft={draft}
              problems={checked ? problems.routing : []}
              queues={queues}
              extension={extension}
              viewerName={data.viewer.name}
              now={data.now}
              onChange={change}
            />
          )}
          {step === "review" && (
            <ReviewStep draft={draft} queues={queues} extension={extension} onEdit={open} />
          )}
          {state === "failed" && <DialogError>{common("failed")}</DialogError>}
          {(state === "noSeats" || (full && step === "review")) && (
            <DialogError>{t("noSeats")}</DialogError>
          )}
          <div className="flex justify-between gap-3">
            {index > 0 ? (
              <Button
                variant="outline"
                className={action}
                disabled={state === "busy"}
                onClick={() => open(shown[index - 1])}
              >
                {common("back")}
              </Button>
            ) : (
              <span />
            )}
            <Button
              className={action}
              disabled={state === "busy" || (step === "review" && full)}
              onClick={goOn}
            >
              {step === "review" ? t(state === "busy" ? "sending" : "send") : common("continue")}
            </Button>
          </div>
        </div>
        <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
          <SectionCard title={draft.name.trim() || t("rail.title")} subtitle={t("rail.subtitle")}>
            <dl>
              <FactRow label={all("list.columns.role")}>{role(draft.role)}</FactRow>
              {draft.role !== "admin" && (
                <FactRow label={t("details.team")}>
                  <bdi>{draft.team || "—"}</bdi>
                </FactRow>
              )}
              {isAgent && (
                <>
                  <FactRow label={t("rail.extension")}>{extension}</FactRow>
                  <FactRow label={t("rail.channels")}>
                    {t("rail.on", {
                      count: agentChannels.filter((c) => draft.routing.channels[c].on).length,
                    })}
                  </FactRow>
                  <FactRow label={t("rail.queues")}>
                    {draft.queueIds.length || t("rail.none")}
                  </FactRow>
                  <FactRow label={t("rail.skills")}>
                    {draft.routing.skills.length || t("rail.none")}
                  </FactRow>
                  <FactRow label={t("rail.seat")}>
                    {t("rail.seatValue", { count: Math.max(0, seatsLeft) })}
                  </FactRow>
                </>
              )}
            </dl>
            {isAgent && (
              <p className="rounded-2xl bg-warning-bg px-4 py-3 text-micro text-warning">
                {full ? t("noSeats") : t("rail.seats", { count: seatsLeft, seats: data.seats })}
              </p>
            )}
          </SectionCard>
          {step === "routing" && (
            <SectionCard title={t("layers.title")} subtitle={t("layers.subtitle")}>
              <ol className="flex flex-col gap-3">
                {(["flow", "queue", "agent"] as const).map((layer, i) => (
                  <li key={layer} className="flex items-start gap-3">
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full text-micro font-medium",
                        layer === "agent"
                          ? "bg-positive-bg text-positive"
                          : "bg-surface-muted text-text-muted",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-mini font-medium text-text-strong">
                        {t(`layers.${layer}.title`)}
                      </span>
                      <span className="text-micro text-text-muted">
                        {t(`layers.${layer}.body`)}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </SectionCard>
          )}
        </aside>
      </div>
    </div>
  );
}
