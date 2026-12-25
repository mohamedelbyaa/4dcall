"use client";

import { useTranslations } from "next-intl";
import { CallReceived, MagicStar } from "@/components/icons";
import type { Message } from "../../lib/types";
import { MessageMeta } from "./message-meta";

type CallMessage = Extract<Message, { kind: "call" }>;

/** Call in the thread: recording player + AI summary. */
export function CallCard({ message: m }: { message: CallMessage }) {
  const t = useTranslations("Chat");
  return (
    <li className="flex justify-end pt-4">
      <div data-tour="call" className="w-full max-w-[448px] rounded-xl bg-surface-muted p-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={t("call.play")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-text-strong"
          >
            <CallReceived className="size-4" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-text-strong">
              {t("call.recording")} · <bdi>{m.duration}</bdi>
            </p>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface"
              role="progressbar"
              aria-label={t("call.recording")}
              aria-valuenow={Math.round(m.progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${m.progress * 100}%` }}
              />
            </div>
          </div>
          <span className="text-[11px] text-text-muted">1×</span>
        </div>
        <div className="mt-4 rounded-lg bg-surface p-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-text-strong">
            <MagicStar className="size-3.5 text-ai" />
            {t("call.summary")}
          </p>
          <p dir="auto" className="pt-2 text-xs text-text-muted">
            {m.summary}
          </p>
        </div>
        <div className="flex justify-end pt-2">
          <MessageMeta channel="call" time={m.time} />
        </div>
      </div>
    </li>
  );
}
