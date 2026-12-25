import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import {
  Call,
  Forward,
  MagicStar,
  MicrophoneSlash1,
  Pause,
  type AppIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { Logo } from "../auth/brand";

export type Scene = "inbox" | "floor" | "transcript";

const card = "rounded-3xl border border-line bg-surface shadow-[0_16px_48px_rgba(15,23,41,0.16)]";

/** A picture of the product beside the sign-up steps (Figma O1 – O7). It says nothing the steps need. */
export function ProductScene({ scene }: { scene: Scene }) {
  const t = useTranslations("SignUp.scene");
  const Window = { inbox: InboxWindow, floor: FloorWindow, transcript: TranscriptWindow }[scene];
  const Front = { inbox: IncomingCard, floor: ActiveCard, transcript: WrapUpCard }[scene];
  return (
    <div
      aria-hidden="true"
      className="relative hidden min-h-[640px] flex-1 overflow-hidden rounded-[32px] bg-linear-to-br from-indigo-100 via-cyan-100 to-white lg:block dark:from-indigo-950 dark:via-cyan-950 dark:to-surface"
    >
      <p className="absolute end-16 top-16 z-10 flex items-center gap-2.5 rounded-full bg-surface px-4 py-2.5 text-body-xxs shadow-lg">
        <span className="size-2 rounded-full bg-status-available" />
        {t(`${scene}.chip`)}
        <span className="font-semibold text-accent-text">
          {scene === "transcript" ? (
            t("transcript.chipValue")
          ) : (
            <bdi>{scene === "floor" ? "94%" : "0:42"}</bdi>
          )}
        </span>
      </p>
      <div className="absolute start-32 -end-24 top-36 bottom-24 flex overflow-hidden rounded-3xl border border-line bg-page shadow-xl">
        <span className="flex w-14 shrink-0 flex-col items-center gap-4 border-e border-line bg-surface pt-5">
          <Logo size={24} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={cn("size-4 rounded-md", i ? "bg-line" : "bg-brand")} />
          ))}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-5 pe-28">
          <p className="font-heading text-h7">{t(`${scene}.window`)}</p>
          <Window />
        </div>
      </div>
      <div className={cn(card, "absolute start-12 bottom-36 z-10 w-[290px] p-4")}>
        <Front />
      </div>
      <div className="absolute start-8 bottom-8 z-20 flex flex-col gap-1.5 rounded-3xl bg-slate-900/85 px-5 py-4 text-white">
        <p className="text-sm font-medium">{t(`${scene}.title`)}</p>
        <p className="text-micro text-white/75">{t(`${scene}.tags`)}</p>
      </div>
    </div>
  );
}

function Bubble({ mine, children }: { mine?: boolean; children: ReactNode }) {
  return (
    <p
      className={cn(
        "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-mini",
        mine ? "self-end bg-brand text-white" : "self-start border border-line bg-surface",
      )}
    >
      {children}
    </p>
  );
}

function InboxWindow() {
  const t = useTranslations("SignUp.scene.inbox");
  return (
    <div className="flex flex-col gap-3">
      <Bubble>{t("hello")}</Bubble>
      <Bubble mine>{t("reply")}</Bubble>
      <div className="flex w-[80%] flex-col gap-2 self-end rounded-2xl border border-line bg-surface p-3.5">
        <p className="flex items-center gap-2 text-mini font-semibold">
          <Call className="size-4 text-accent-text" />
          {t("recording")} · <bdi>1:29</bdi>
        </p>
        <span className="h-1 w-2/3 rounded-full bg-brand" />
        <p className="flex gap-2 text-micro text-text-muted">
          <MagicStar className="size-3.5 shrink-0 text-ai" />
          {t("summary")}
        </p>
      </div>
    </div>
  );
}

function FloorWindow() {
  const t = useTranslations("SignUp.scene.floor");
  const numbers = { waiting: "7", level: "82%", answered: "312" } as const;
  const queues = { support: "85%", whatsapp: "91%", sales: "95%" } as const;
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {(["waiting", "level", "answered"] as const).map((key) => (
          <div key={key} className="flex flex-col gap-1 rounded-2xl bg-surface p-3">
            <span className="truncate text-micro text-text-muted">{t(key)}</span>
            <span className="font-heading text-h7 font-medium">{numbers[key]}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col divide-y divide-line rounded-2xl bg-surface px-4">
        {(["support", "whatsapp", "sales"] as const).map((key) => (
          <p key={key} className="flex justify-between gap-3 py-3 text-mini">
            {t(key)}
            <span className="font-medium text-positive">{queues[key]}</span>
          </p>
        ))}
      </div>
    </>
  );
}

function TranscriptWindow() {
  const t = useTranslations("SignUp.scene.transcript");
  return (
    <div className="flex flex-col gap-3.5">
      {(["line1", "line2", "line3", "line4"] as const).map((line, i) => (
        <div key={line} className="flex flex-col gap-0.5 text-mini">
          <p className="text-micro text-text-muted">
            {t(i % 2 ? "agent" : "customer")} · <bdi>{["0:04", "0:11", "0:25", "0:41"][i]}</bdi>
          </p>
          <p>{t(line)}</p>
        </div>
      ))}
    </div>
  );
}

function Caller({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-muted text-body-xxs font-semibold text-accent-text">
        MA
      </span>
      <div className="min-w-0">
        <p className="truncate text-body-xxs font-medium text-text-strong">
          <bdi>Mohammed Alqahtani</bdi>
        </p>
        <p className="text-micro text-text-muted">{children}</p>
      </div>
    </div>
  );
}

const pill = "rounded-full px-2 py-0.5 text-micro";
const fakeButton = "rounded-xl py-2 text-center text-mini font-medium";

function IncomingCard() {
  const t = useTranslations("SignUp.scene.inbox");
  return (
    <div className="flex flex-col gap-3">
      <p className="text-micro font-medium text-accent-text">{t("incoming")}</p>
      <Caller>
        <bdi dir="ltr">+966 55 987 6543</bdi>
      </Caller>
      <p className="flex flex-wrap gap-1.5">
        <span className={cn(pill, "bg-surface-muted")}>{t("queue")}</span>
        <span className={cn(pill, "bg-warning-bg text-warning")}>
          {t("waited", { time: "0:42" })}
        </span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        <span className={cn(fakeButton, "border border-line")}>{t("decline")}</span>
        <span className={cn(fakeButton, "bg-call-accept text-call-accept-fg")}>{t("answer")}</span>
      </div>
    </div>
  );
}

function ActiveCard() {
  const t = useTranslations("SignUp.scene.floor");
  const actions: [AppIcon, "mute" | "hold" | "transfer"][] = [
    [MicrophoneSlash1, "mute"],
    [Pause, "hold"],
    [Forward, "transfer"],
  ];
  return (
    <div className="flex flex-col gap-3">
      <p className="text-micro font-medium text-accent-text">{t("active")}</p>
      <Caller>
        <bdi>03:12</bdi> · {t("recording")}
      </Caller>
      <div className="grid grid-cols-3 gap-2">
        {actions.map(([Icon, key]) => (
          <span key={key} className="flex flex-col items-center gap-1 text-micro text-text-muted">
            <span className="flex size-9 items-center justify-center rounded-full bg-surface-muted text-text-strong">
              <Icon className="size-4" />
            </span>
            {t(key)}
          </span>
        ))}
      </div>
      <span className={cn(fakeButton, "bg-call-end text-white")}>{t("end")}</span>
    </div>
  );
}

function WrapUpCard() {
  const t = useTranslations("SignUp.scene.transcript");
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-body-xxs font-medium">
        {t("wrapUp")}
        <span className={cn(pill, "bg-warning-bg text-warning")}>
          {t("left", { time: "0:40" })}
        </span>
      </p>
      <p className="flex flex-col gap-1 text-micro text-text-muted">
        {t("disposition")}
        <span className="rounded-xl bg-surface-muted px-3 py-2 text-mini text-text-strong">
          {t("resolved")}
        </span>
      </p>
      <span className={cn(fakeButton, "bg-brand text-white")}>{t("done")}</span>
    </div>
  );
}
