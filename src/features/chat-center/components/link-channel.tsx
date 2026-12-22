"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { LinkAccountDialog, unlinkAccount, type LinkedAccount } from "@/features/channels-identity";
import { useInternal } from "../lib/internal-store";
import type { Channel, Conversation } from "../lib/types";

/** How long "Undo" stays available (12_states_guide). */
const UNDO_MS = 10_000;

/** "Add Connection" (4.4): links the customer's account, moves its messages here, and offers Undo. */
export function LinkChannel({
  conversation,
  channel,
  onClose,
  onUndo,
}: {
  conversation: Conversation;
  channel: Channel;
  onClose: () => void;
  onUndo: (channel: Channel) => void;
}) {
  const t = useTranslations("Chat");
  const addLink = useInternal((s) => s.addLink);
  const removeLink = useInternal((s) => s.removeLink);
  const channelName = t(`contact.channel.${channel}`);

  const linked = (account: LinkedAccount) => {
    addLink(conversation.id, { channel, account });
    onClose();
    toast.custom(
      (id) => (
        <div
          role="status"
          className="flex w-[356px] items-center gap-3 rounded-xl bg-slate-950 py-3 ps-5 pe-3 text-white shadow-[0_8px_32px_rgba(15,23,41,0.25)]"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-sm font-semibold">
              {t.rich("link.done", {
                channel: channelName,
                name: conversation.name,
                bdi: (chunks) => <bdi>{chunks}</bdi>,
              })}
            </p>
            {account.conversationCount > 0 && (
              <p className="text-micro text-slate-300">
                {t("link.moved", { count: account.conversationCount })}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              unlinkAccount(account.id);
              removeLink(conversation.id, account.id);
              onUndo(channel);
              toast.dismiss(id);
            }}
            className="shrink-0 rounded-lg border border-white/25 px-3 py-1.5 text-sm font-medium outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {t("link.undo")}
          </button>
        </div>
      ),
      { duration: UNDO_MS },
    );
  };

  return (
    <LinkAccountDialog
      channel={channel}
      channelName={channelName}
      contactName={conversation.name}
      onLinked={linked}
      onClose={onClose}
    />
  );
}
