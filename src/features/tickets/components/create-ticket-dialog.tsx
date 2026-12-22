"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Add, CloudUpload, User } from "@/components/icons";
import { ActionToast, ToastButton } from "@/components/shared/action-toast";
import { DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { FormField, TextareaField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { SoonButton } from "@/components/shared/soon-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import type { Channel } from "@/features/chat-center";
import { Link } from "@/i18n/navigation";
import { initialsOf } from "@/lib/initials";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { assignable, canView } from "../lib/access";
import { NOBODY } from "../lib/tickets";
import {
  priorities,
  type Priority,
  type Requester,
  type TicketsContext,
  type TicketStatus,
} from "../lib/types";
import { createTicket } from "../services/tickets";
import { RequesterField } from "./requester-field";

const channels: Channel[] = ["call", "whatsapp", "instagram", "messenger"];
/** A new ticket can't start finished. */
const startStatuses: TicketStatus[] = ["new", "open", "inProgress", "waiting"];

const channelsOf = (r: Requester | null) => (r?.channels.length ? r.channels : channels);
const defaultChannel = (r: Requester | null): Channel =>
  channelsOf(r).includes("whatsapp") ? "whatsapp" : channelsOf(r)[0];

/** The one way to create a ticket (4.2a, 6.3; Figma 2572:184943): from a conversation, or on its own. */
export function CreateTicketDialog({
  context,
  requester: fixed,
  requesters,
  initialStatus = "open",
  onClose,
}: {
  context: TicketsContext;
  /** The customer of the open conversation. Missing = pick one of `requesters`. */
  requester?: Requester;
  requesters?: Requester[];
  initialStatus?: TicketStatus;
  onClose: () => void;
}) {
  const t = useTranslations("Tickets");
  const common = useTranslations("Common");
  const { viewer, agents, categories } = context;
  const [requester, setRequester] = useState<Requester | null>(fixed ?? null);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TicketStatus>(initialStatus);
  const [priority, setPriority] = useState<Priority>("normal");
  const [categoryId, setCategoryId] = useState("");
  const [channel, setChannel] = useState(defaultChannel(requester));
  const [assignee, setAssignee] = useState(NOBODY);
  const [state, setState] = useState<"idle" | "invalid" | "busy" | "failed">("idle");
  const busy = state === "busy";
  const required = (missing: boolean) =>
    state === "invalid" && missing ? t("create.required") : undefined;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // The dialog can sit inside another form's React tree.
    e.stopPropagation();
    if (!requester || !subject.trim() || !categoryId) return setState("invalid");
    setState("busy");
    try {
      const ticket = await createTicket(
        {
          subject: subject.trim(),
          description: description.trim(),
          requester,
          source: fixed ? "conversation" : "standalone",
          channel,
          status,
          priority,
          categoryId,
          assigneeId: assignee === NOBODY ? null : assignee,
        },
        context,
      );
      onClose();
      toast.custom((id) => (
        <ActionToast
          title={t.rich("create.done", { id: ticket.id, bdi: (chunks) => <bdi>{chunks}</bdi> })}
          body={t("create.doneBody", { team: ticket.team })}
        >
          {canView(viewer, ticket) && (
            <ToastButton asChild>
              <Link href={`/tickets/${ticket.id}`} onClick={() => toast.dismiss(id)}>
                {t("create.openTicket")}
              </Link>
            </ToastButton>
          )}
        </ActionToast>
      ));
    } catch {
      setState("failed");
    }
  };

  // White fields on the white card, as in the design.
  const white = "bg-surface dark:bg-surface";

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent
        className="max-w-[752px] gap-0 overflow-hidden rounded-[36px] bg-surface p-0"
        // A click beside the card must not throw away what was typed.
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="flex min-h-20 shrink-0 flex-col justify-center gap-1 border-b border-line py-4 ps-6 pe-20">
          <DialogTitle>{t("create.title")}</DialogTitle>
          <DialogDescription className="text-micro">
            {t(fixed ? "create.bodyLinked" : "create.body")}
          </DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex min-h-0 flex-col">
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 py-4 sm:px-8">
            {fixed ? (
              <p className="mb-3 flex items-center gap-1.5 rounded-[14px] border border-line bg-page px-4 py-3.5 text-body-xxs font-medium">
                <span className="size-[7px] shrink-0 rounded-full bg-online" />
                <span>
                  {t.rich("create.source", {
                    channel: t(`channel.${channel}`),
                    name: fixed.name,
                    bdi: (chunks) => <bdi>{chunks}</bdi>,
                  })}
                </span>
              </p>
            ) : (
              <RequesterField
                value={requester}
                options={requesters}
                onChange={(r) => {
                  setRequester(r);
                  setChannel(defaultChannel(r));
                }}
                error={required(!requester)}
              />
            )}
            <FormField
              label={t("create.subject")}
              value={subject}
              maxLength={120}
              dir="auto"
              className={white}
              error={required(!subject.trim())}
              onChange={(e) => setSubject(e.target.value)}
            />
            <TextareaField
              label={t("create.description")}
              value={description}
              placeholder={t("create.descriptionHint")}
              maxLength={4000}
              dir="auto"
              className={white}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="grid gap-x-2.5 gap-y-3 sm:grid-cols-2">
              {fixed && (
                // The contact's own data: it is changed in Contacts, not from a ticket.
                <>
                  <FormField
                    label={t("fields.phone")}
                    value={fixed.phone ? formatPhone(fixed.phone) : "—"}
                    ltr
                    readOnly
                    className={white}
                  />
                  <FormField
                    label={t("fields.email")}
                    value={fixed.email || "—"}
                    ltr
                    readOnly
                    className={white}
                  />
                  <FormField
                    label={t("create.contactName")}
                    value={fixed.name}
                    readOnly
                    className={white}
                  />
                  <FormField
                    label={t("create.accountName")}
                    value={fixed.company || "—"}
                    readOnly
                    className={white}
                  />
                </>
              )}
              <SelectField
                label={t("fields.status")}
                value={status}
                options={startStatuses.map((v) => ({ value: v, label: t(`status.${v}`) }))}
                onChange={setStatus}
                className={white}
              />
              <SelectField
                label={t("fields.priority")}
                value={priority}
                options={priorities.map((v) => ({ value: v, label: t(`priority.${v}`) }))}
                onChange={setPriority}
                className={cn(
                  white,
                  (priority === "high" || priority === "urgent") && "text-negative",
                )}
              />
              <SelectField
                label={t("fields.channel")}
                value={channel}
                options={channelsOf(requester).map((v) => ({
                  value: v,
                  label: t(`channel.${v}`),
                }))}
                onChange={setChannel}
                className={white}
              />
              <SelectField
                label={t("create.assignTo")}
                value={assignee}
                options={[
                  {
                    value: NOBODY,
                    label: t("unassigned"),
                    icon: (
                      <span className="flex size-8 items-center justify-center rounded-full bg-field dark:bg-surface-muted">
                        <User className="size-4" />
                      </span>
                    ),
                  },
                  ...assignable(viewer, agents).map((a) => ({
                    value: a.id,
                    label: a.name,
                    icon: (
                      <InitialsAvatar initials={initialsOf(a.name)} className="size-8 text-micro" />
                    ),
                  })),
                ]}
                onChange={setAssignee}
                // No box around it: the avatar marks the field.
                className="border-transparent bg-transparent ps-0 shadow-none dark:bg-transparent"
              />
              <div className="sm:col-span-2">
                <SelectField
                  label={t("fields.category")}
                  value={categoryId}
                  placeholder={t("create.pickCategory")}
                  options={categories.map((c) => ({ value: c.id, label: c.name }))}
                  onChange={setCategoryId}
                  error={required(!categoryId)}
                  className={white}
                />
              </div>
            </div>
            <div className="mt-4 flex h-[100px] shrink-0 items-center justify-center rounded-2xl border border-dashed border-line-strong">
              <SoonButton
                type="button"
                variant="ghost"
                soonLabel={common("soon")}
                className="h-[84px] flex-col gap-0 text-mini font-medium text-text-muted"
              >
                <CloudUpload className="size-12" />
                {t("create.attach")}
              </SoonButton>
            </div>
            {state === "failed" && <DialogError>{common("failed")}</DialogError>}
          </div>
          <div className="flex shrink-0 flex-wrap justify-end gap-2.5 px-5 pt-4 pb-8 sm:px-8">
            <DialogButton
              variant="outline"
              className="h-10 rounded-lg px-8 text-body-sm"
              disabled={busy}
              onClick={onClose}
            >
              {common("cancel")}
            </DialogButton>
            <DialogButton
              type="submit"
              className="h-10 rounded-lg px-8 text-body-sm"
              disabled={busy}
            >
              {busy ? common("saving") : t("create.submit")}
            </DialogButton>
          </div>
        </form>
        {/* Last, so the first field gets the focus. */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={common("close")}
          disabled={busy}
          onClick={onClose}
          className="absolute end-4 top-4 size-12 rounded-full border border-line text-text-strong"
        >
          <Add className="size-6 rotate-45" />
        </Button>
      </DialogContent>
    </Dialog>
  );
}
