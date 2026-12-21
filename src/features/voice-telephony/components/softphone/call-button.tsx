"use client";

import { useTranslations } from "next-intl";
import { Call } from "@/components/icons";
import { cn } from "@/lib/utils";
import type { AgentStatus } from "../../lib/types";

const STATUS_DOT: Record<AgentStatus, string> = {
  available: "bg-status-available",
  busy: "bg-status-busy",
  away: "bg-status-busy",
  break: "bg-status-busy",
  acw: "bg-status-acw",
  offline: "bg-status-offline",
};

/**
 * Floating call button (Figma "Call entry v4", Softphone v2 "Call button" 2382:8518 and
 * "Call button · missed" 2382:8519). Dot = agent status, red badge = missed calls.
 */
export function CallButton({
  status,
  missed,
  expanded,
  onClick,
}: {
  status: AgentStatus;
  missed: number;
  expanded: boolean;
  onClick: () => void;
}) {
  const t = useTranslations("Softphone");
  const statusLabel = t(`status.${status}`);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-label={[
        t("button.label", { status: statusLabel }),
        missed > 0 && t("button.missed", { count: missed }),
      ]
        .filter(Boolean)
        .join(", ")}
      className="group relative size-16 shrink-0 rounded-full outline-none"
    >
      <span className="absolute inset-1 flex items-center justify-center rounded-full bg-brand text-white shadow-[0_6px_16px_rgb(0_0_0/0.25)] transition-transform group-hover:scale-[1.04] group-focus-visible:ring-4 group-focus-visible:ring-ring/40 group-active:scale-95">
        <Call className="size-[22px]" variant="Linear" />
      </span>
      <span
        className={cn(
          "absolute end-1 bottom-1 size-4 rounded-full border-[3px] border-page",
          STATUS_DOT[status],
        )}
        aria-hidden="true"
      />
      {missed > 0 && (
        <span
          className="absolute end-0 top-0 flex size-5 items-center justify-center rounded-full border-2 border-page bg-unread text-[10px] font-semibold text-white tabular-nums"
          aria-hidden="true"
        >
          {missed > 9 ? "9+" : missed}
        </span>
      )}
    </button>
  );
}
