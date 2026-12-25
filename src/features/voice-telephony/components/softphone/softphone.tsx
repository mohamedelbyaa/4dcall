"use client";

import type { ReactNode } from "react";
import { useSoftphone } from "../../lib/store";
import { useCallSimulator } from "../../hooks/use-call-simulator";
import type { View } from "../../lib/types";
import { CallButton } from "./call-button";
import { DemoMenu } from "./demo-menu";
import { ActiveCard } from "./states/active";
import { AfterCallWorkCard } from "./states/after-call-work";
import { AudioSettingsCard } from "./states/audio-settings";
import { CallFailedCard } from "./states/call-failed";
import { CallingCard } from "./states/calling";
import { ConsultingCard } from "./states/consulting";
import { IncomingCard } from "./states/incoming";
import { LeaveWarningCard } from "./states/leave-warning";
import { MissedToast } from "./states/missed-toast";
import { NewCallCard } from "./states/new-call";
import { NoAnswerCard } from "./states/no-answer";
import { ReconnectingCard } from "./states/reconnecting";
import { TransferFailedCard } from "./states/transfer-failed";
import { VoicemailCard } from "./states/voicemail";

/** Mock engine demo controls: on in development, or when NEXT_PUBLIC_SOFTPHONE_DEMO=1. */
const SHOW_DEMO =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SOFTPHONE_DEMO === "1";

/**
 * Softphone (MOD-03 · 5.1, D-026): floating call button bottom-end on every screen,
 * with the card for the current state opening above it (Figma "Softphone v2" 665:3294,
 * "E · Open · card above the button" 2380:8480).
 * `demo` = other modules' mock events for the demo menu.
 */
export function Softphone({ demo }: { demo?: ReactNode }) {
  useCallSimulator();
  const s = useSoftphone();
  const party = "call" in s.view ? s.view.call.party : null;

  return (
    <div className="pointer-events-none fixed end-6 bottom-6 z-40 flex flex-col items-end gap-3 *:pointer-events-auto">
      {s.leaveWarning && party && <LeaveWarningCard party={party} />}
      {s.reconnect && <ReconnectingCard reconnect={s.reconnect} />}
      {s.audioOpen && <AudioSettingsCard />}
      {s.missedToast && !s.open && <MissedToast queue={s.missedToast.queue} />}
      {s.open && <ViewCard view={s.view} />}
      <div data-tour="phone" className="flex items-center gap-3">
        {SHOW_DEMO && <DemoMenu>{demo}</DemoMenu>}
        <CallButton
          status={s.status}
          missed={s.missedCount}
          expanded={s.open}
          onClick={() => s.dispatch({ type: "toggleOpen" })}
        />
      </div>
    </div>
  );
}

function ViewCard({ view }: { view: View }) {
  const card = (() => {
    switch (view.kind) {
      case "idle":
        return null;
      case "newCall":
        return <NewCallCard view={view} />;
      case "incoming":
        return <IncomingCard view={view} />;
      case "calling":
        return <CallingCard view={view} />;
      case "noAnswer":
        return <NoAnswerCard view={view} />;
      case "failed":
        return <CallFailedCard view={view} />;
      case "active":
        return <ActiveCard view={view} />;
      case "consulting":
        return <ConsultingCard view={view} />;
      case "transferFailed":
        return <TransferFailedCard view={view} />;
      case "acw":
        return <AfterCallWorkCard view={view} />;
      case "voicemail":
        return <VoicemailCard view={view} />;
    }
  })();
  if (!card) return null;
  // Keyed by state so each new state animates in.
  return (
    <div key={view.kind} className="animate-in duration-200 fade-in slide-in-from-bottom-2">
      {card}
    </div>
  );
}
