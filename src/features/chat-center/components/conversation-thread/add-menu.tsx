"use client";

import { useTranslations } from "next-intl";
import { Add, DocumentText, EmojiHappy, MessageText, Paperclip2 } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Common emoji for quick use. A full picker (search, all emoji) needs a library: owner decides. */
const EMOJI = [
  "😊",
  "🙏",
  "👍",
  "👋",
  "✅",
  "🎉",
  "😀",
  "😂",
  "❤️",
  "🔥",
  "👏",
  "🤝",
  "😔",
  "🙌",
  "⏳",
  "📞",
  "📎",
  "💳",
];

/**
 * Round "+" button next to a message box (main composer and internal chat panel).
 * Attach and Emoji are always there; Quick replies and WhatsApp template only where they fit.
 */
export function AddMenu({
  inputId,
  onEmoji,
  quickReplies = false,
  template = false,
}: {
  /** The text box to focus again after picking. */
  inputId: string;
  onEmoji: (emoji: string) => void;
  quickReplies?: boolean;
  template?: boolean;
}) {
  const t = useTranslations("Chat.composer");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("more")}
        className="flex size-[50px] shrink-0 items-center justify-center rounded-full bg-field text-text-strong outline-none hover:bg-line-strong focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <Add className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        className="min-w-48"
        // Go back to typing after picking from the menu.
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          document.getElementById(inputId)?.focus();
        }}
      >
        <DropdownMenuItem>
          <Paperclip2 className="size-4" />
          {t("attach")}
        </DropdownMenuItem>
        {quickReplies && (
          <DropdownMenuItem>
            <MessageText className="size-4" />
            {t("quickReplies")}
          </DropdownMenuItem>
        )}
        {template && (
          <DropdownMenuItem>
            <DocumentText className="size-4" />
            {t("template")}
          </DropdownMenuItem>
        )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <EmojiHappy className="size-4" />
            {t("emoji")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="grid grid-cols-6 gap-0.5 p-1.5">
            {EMOJI.map((e) => (
              <DropdownMenuItem
                key={e}
                aria-label={e}
                onSelect={() => onEmoji(e)}
                className="size-9 justify-center p-0 text-lg"
              >
                {e}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
