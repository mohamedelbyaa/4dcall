"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { CloseCircle, DocumentText } from "@/components/icons";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogError } from "@/components/shared/dialog-parts";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { daysAgo, formatDate, formatTime } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { isOver, type SupportRequest } from "../../lib/help";
import { replyToRequest, resolveRequest } from "../../services/support";
import { FilePicker } from "./file-picker";
import { RequestStatusBadge } from "./support-requests";

/** One request and its answers, beside the list (Figma H5). */
export function RequestSheet({
  request,
  onClose,
  ...rest
}: {
  request: SupportRequest | null;
  by: string;
  now: number;
  timeZone: string;
  onClose: () => void;
}) {
  const common = useTranslations("Common");
  const locale = useLocale();
  return (
    <Sheet open={request !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={locale === "ar" ? "left" : "right"}
        showCloseButton={false}
        aria-describedby={undefined}
        // The sheet is on the end side in both directions: "left" and "right" only pick the animation.
        className="inset-y-3 start-auto end-3 h-auto w-[calc(100%-1.5rem)] gap-0 overflow-hidden rounded-3xl border border-line bg-surface sm:max-w-[500px]"
      >
        {request && <Details key={request.id} request={request} {...rest} />}
        <SheetClose
          aria-label={common("close")}
          className="absolute end-4 top-4 rounded-lg p-1 text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <CloseCircle className="size-[18px]" />
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}

function Details({
  request: r,
  by,
  now,
  timeZone,
}: {
  request: SupportRequest;
  by: string;
  now: number;
  timeZone: string;
}) {
  const t = useTranslations("Help");
  const common = useTranslations("Common");
  const locale = useLocale();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");

  const run = async (action: () => Promise<void>, done: string) => {
    setState("busy");
    try {
      await action();
    } catch {
      return setState("failed");
    }
    setState("idle");
    setText("");
    setFiles([]);
    toast.custom(() => <ActionToast title={done} />);
  };
  const when = (at: string) => {
    const days = daysAgo(at, new Date(now), timeZone);
    const time = formatTime(at, timeZone);
    if (days <= 0) return t("sheet.today", { time });
    return `${formatDate(at, locale, timeZone)}, ${time}`;
  };

  const facts = [
    [t("columns.category"), t(`categories.${r.category}`)],
    [t("columns.priority"), t(`priorities.${r.priority}`)],
    [t("sheet.opened"), when(r.openedAt)],
  ];

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-line p-5">
        <p className="flex items-center gap-2 pe-8 text-mini font-medium text-text-muted">
          <bdi>{r.id}</bdi>
          <RequestStatusBadge status={r.status} />
        </p>
        <SheetTitle className="text-h8 leading-snug">
          <bdi>{r.subject}</bdi>
        </SheetTitle>
        <dl className="grid grid-cols-3 gap-3">
          {facts.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="text-micro text-text-muted">{label}</dt>
              <dd className="text-mini font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ol className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
        {r.messages.map((m, i) => (
          <li key={m.id} className="flex flex-col gap-5">
            <div className="flex gap-3">
              <InitialsAvatar
                initials={initialsOf(m.by)}
                size="sm"
                className={m.support ? "bg-positive-bg text-positive" : undefined}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <p className="text-mini">
                  <bdi className="font-medium">{m.by}</bdi>{" "}
                  <span className="text-text-muted">
                    {m.support && <>· {t("sheet.team")} </>}· {when(m.at)}
                  </span>
                </p>
                <p className="text-body-xxs leading-relaxed text-text-default">
                  <bdi>{m.text}</bdi>
                </p>
                {m.files.map((name) => (
                  <p
                    key={name}
                    className="flex items-center gap-2 self-start rounded-lg border border-line px-2.5 py-1.5 text-micro text-text-muted"
                  >
                    <DocumentText className="size-3.5" />
                    <bdi>{name}</bdi>
                  </p>
                ))}
              </div>
            </div>
            {i === 0 && r.assignee && (
              <p className="self-center rounded-full bg-surface-muted px-3 py-1 text-micro text-text-muted">
                {t("sheet.assigned", { name: r.assignee })}
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-3 border-t border-line p-5">
        {r.status === "waiting" && (
          <p className="rounded-xl border border-warning-line bg-warning-bg px-3.5 py-2.5 text-mini text-warning">
            {t("sheet.waiting", { name: r.assignee ?? t("sheet.team") })}
          </p>
        )}
        {isOver(r) ? (
          <p className="text-mini text-text-muted">{t("sheet.over")}</p>
        ) : (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              const names = files.map((f) => f.name);
              void run(() => replyToRequest(r, text.trim(), names, by), t("sheet.replied"));
            }}
          >
            <Textarea
              aria-label={t("sheet.reply")}
              placeholder={t("sheet.reply")}
              maxLength={4000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="max-h-40 min-h-20 rounded-xl bg-page dark:bg-page"
            />
            <FilePicker compact files={files} onChange={setFiles} />
            {state === "failed" && <DialogError>{common("failed")}</DialogError>}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-xl px-4"
                disabled={state === "busy"}
                onClick={() => void run(() => resolveRequest(r), t("sheet.resolved"))}
              >
                {t("sheet.resolve")}
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-xl px-4"
                disabled={state === "busy" || !text.trim()}
              >
                {t("sheet.send")}
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
