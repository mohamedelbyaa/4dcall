"use client";

import { useTranslations } from "next-intl";
import type { KeyboardEvent } from "react";
import { Send2 } from "@/components/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { useMentionInput } from "../hooks/use-mention-input";
import { MentionPicker } from "./internal-notes";
import { noteText } from "./internal-notes/note-card";

/** Ring and send button of a message that goes to the internal team chat. */
export const chatFieldStyle = {
  field: "ring-1 ring-indigo-500",
  send: "bg-indigo-500 text-neutral-50 hover:bg-indigo-500/90",
};

/**
 * Pill text field with the @mention picker and the round send button (Figma 2492:222970, 2499:64882).
 * Used by the thread composer and the internal chat panel. Enter sends, Shift+Enter adds a line.
 */
export function MessageField({
  id,
  label,
  sendLabel,
  input,
  onSubmit,
  canSend,
  readOnly,
  mentions = true,
  fieldClassName,
  sendClassName,
}: {
  id: string;
  /** Placeholder and accessible name. */
  label: string;
  sendLabel: string;
  input: ReturnType<typeof useMentionInput<HTMLTextAreaElement>>;
  onSubmit: () => void;
  canSend: boolean;
  readOnly?: boolean;
  /** Show the @ button. */
  mentions?: boolean;
  fieldClassName?: string;
  sendClassName?: string;
}) {
  const t = useTranslations("Chat.internal");

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (input.onKeyDown(e)) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div
      className={cn(
        "relative flex min-h-12 min-w-0 flex-1 items-end gap-2 rounded-[24px] bg-field py-1 ps-4 pe-1",
        fieldClassName,
      )}
    >
      {input.picker.open && (
        <MentionPicker
          id={input.picker.id}
          options={input.picker.options}
          active={input.picker.active}
          onPick={input.picker.pick}
          onHover={input.picker.setActive}
          className="absolute start-0 bottom-full mb-2"
        />
      )}
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        rows={1}
        placeholder={label}
        autoComplete="off"
        {...input.inputProps}
        onKeyDown={onKeyDown}
        readOnly={readOnly}
        className="my-[9px] min-w-0 flex-1 resize-none bg-transparent text-[13px] leading-[22px] text-text-strong outline-none placeholder:text-text-muted"
      />
      {mentions && (
        <button
          type="button"
          aria-label={t("mention")}
          onClick={input.openPicker}
          className={cn(
            "mb-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-field text-base leading-none hover:bg-line",
            noteText,
          )}
        >
          @
        </button>
      )}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="submit"
            aria-label={sendLabel}
            disabled={!canSend}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full disabled:cursor-not-allowed",
              sendClassName,
            )}
          >
            <Send2 className="size-5 rtl:-scale-x-100" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">{sendLabel}</TooltipContent>
      </Tooltip>
    </div>
  );
}
