"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { HubChannel } from "../../lib/types";
import { ConnectForm } from "./connect-form";

/** 11.5 Connect channel (Figma 687:3990 …): one card with four states. null = closed. */
export function ConnectDialog({
  channel,
  onClose,
  onBack,
}: {
  channel: HubChannel | null;
  onClose: () => void;
  /** "Back to channels" after connecting. */
  onBack: () => void;
}) {
  return (
    <Dialog open={channel !== null} onOpenChange={(open) => !open && onClose()}>
      {channel && (
        <DialogContent
          // A click beside the card must not throw away a pasted token. Esc and Cancel close it.
          onInteractOutside={(e) => e.preventDefault()}
        >
          <ConnectForm key={channel.kind} channel={channel} onCancel={onClose} onBack={onBack} />
        </DialogContent>
      )}
    </Dialog>
  );
}
