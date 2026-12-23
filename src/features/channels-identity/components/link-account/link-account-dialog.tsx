"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { LinkableChannel, LinkedAccount, LinkResult } from "../../lib/types";
import { linkAccount, unlinkAccount } from "../../services/accounts";
import { AccountResult } from "./account-result";

interface LinkAccountProps {
  channel: LinkableChannel;
  /** The channel's translated name. */
  channelName: string;
  contactName: string;
  /** The account now belongs to the contact: move its conversation and close. */
  onLinked: (account: LinkedAccount) => void;
}

/** How long "Linked" stays on screen before the dialog closes. */
const DONE_DELAY = 900;

/** 4.4 Link account (Figma 689:95429, 692:3623, 689:96295): find the customer's account and link it. Mounted = open. */
export function LinkAccountDialog({
  onClose,
  ...props
}: LinkAccountProps & { onClose: () => void }) {
  const t = useTranslations("Channels.link");
  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        closeLabel={t("close")}
        className="top-[min(180px,10vh)] mt-0 max-w-[560px] gap-4 rounded-2xl p-6"
      >
        <LinkAccountForm {...props} />
      </DialogContent>
    </Dialog>
  );
}

function LinkAccountForm({ channel, channelName, contactName, onLinked }: LinkAccountProps) {
  const t = useTranslations("Channels.link");
  const [handle, setHandle] = useState("");
  const [result, setResult] = useState<LinkResult | null>(null);
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  const lineId = useId();
  const linked = result?.status === "linked" ? result.account : null;
  const problem =
    result?.status === "notFound"
      ? t("notFound", { channel: channelName })
      : result?.status === "network"
        ? t("network")
        : null;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const submit = async () => {
    if (!handle.trim() || busy || linked) return;
    setBusy(true);
    setResult(null);
    const next = await linkAccount(channel, handle, contactName).catch((): LinkResult => ({
      status: "network",
    }));
    if (!mounted.current) {
      // Closed while searching = cancelled.
      if (next.status === "linked") unlinkAccount(next.account.id);
      return;
    }
    setBusy(false);
    setResult(next);
    // Not cleared on close: once linked, closing early must still move the conversation.
    if (next.status === "linked") setTimeout(() => onLinked(next.account), DONE_DELAY);
  };

  return (
    <>
      <div className="flex flex-col gap-1 pe-8">
        <DialogTitle>{t("title", { channel: channelName })}</DialogTitle>
        <DialogDescription>
          {t("body", { channel: channelName, name: contactName.split(" ")[0] })}
        </DialogDescription>
      </div>
      <form
        className="flex flex-col gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="flex gap-4">
          <Input
            value={handle}
            onChange={(e) => {
              setHandle(e.target.value);
              setResult(null);
            }}
            disabled={busy || linked !== null}
            aria-label={t("label", { channel: channelName })}
            aria-invalid={problem ? true : undefined}
            aria-describedby={problem ? lineId : undefined}
            placeholder={t("placeholder")}
            autoComplete="off"
            className="rounded-lg bg-page not-placeholder-shown:[direction:ltr] rtl:not-placeholder-shown:text-end dark:bg-page"
          />
          <Button
            type="submit"
            disabled={!handle.trim() || busy || linked !== null}
            className="rounded-lg px-3 text-body-sm"
          >
            {t(busy ? "searching" : "continue")}
          </Button>
        </div>
        {problem && (
          <p id={lineId} role="alert" className="text-micro text-negative">
            {problem}
          </p>
        )}
      </form>
      {(result?.status === "linked" || result?.status === "taken") && (
        <AccountResult
          account={result.account}
          takenBy={result.status === "taken" ? result.contactName : null}
        />
      )}
    </>
  );
}
