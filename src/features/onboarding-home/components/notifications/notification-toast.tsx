"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { CloseCircle } from "@/components/icons";
import { ActionToast, ToastButton } from "@/components/shared/action-toast";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useSoftphone } from "@/features/voice-telephony";
import { Link } from "@/i18n/navigation";
import { useNotificationText } from "../../hooks/use-notification-text";
import type { AppNotification, NotificationEvent } from "../../lib/notifications";
import { markNotifications, receive } from "../../services/notifications";

/** A new notification while the app is open (Figma N3 and P7). */
export function announce(notification: AppNotification): void {
  receive(notification);
  toast.custom((id) => <NotificationToast notification={notification} toastId={id} />, {
    duration: 8000,
  });
}

function NotificationToast({
  notification: n,
  toastId,
}: {
  notification: AppNotification;
  toastId: string | number;
}) {
  const t = useTranslations("Notifications");
  const common = useTranslations("Common");
  const textOf = useNotificationText();
  const { title, line } = textOf(n);
  const close = () => toast.dismiss(toastId);
  return (
    <div className="relative">
      <ActionToast title={<span className="block pe-6">{title}</span>} body={line} stacked>
        {n.href && (
          <div className="flex gap-2">
            <ToastButton asChild>
              <Link
                href={n.href}
                onClick={() => {
                  markNotifications(true, new Set([n.id]));
                  close();
                }}
              >
                {t("open")}
              </Link>
            </ToastButton>
            <ToastButton className="border-transparent" onClick={close}>
              {t("dismiss")}
            </ToastButton>
          </div>
        )}
      </ActionToast>
      <button
        type="button"
        aria-label={common("close")}
        onClick={close}
        className="absolute end-3 top-3 rounded-md p-0.5 text-slate-300 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <CloseCircle className="size-4" />
      </button>
    </div>
  );
}

const demo: {
  key: "mention" | "assigned" | "statusChanged";
  event: NotificationEvent;
  href?: string;
}[] = [
  {
    key: "mention",
    event: {
      kind: "mention",
      by: "Omar Khalid",
      text: "Can you check the call recording?",
      about: "INC-1042",
    },
    href: "/tickets/INC-1042",
  },
  {
    key: "assigned",
    event: {
      kind: "assigned",
      contact: "Noura Alqahtani",
      channel: "whatsapp",
      team: "Customer Care",
    },
    href: "/chat?conversation=c-noura",
  },
  {
    key: "statusChanged",
    event: { kind: "statusChanged", status: "break", by: "Huda Zahrani", reason: "meeting" },
  },
];

/** Items of the development-only demo menu, until the realtime connection sends these. */
export function NotificationDemo() {
  const t = useTranslations("Notifications.demo");
  const setStatus = useSoftphone((s) => s.setStatus);
  return demo.map(({ key, event, href }) => (
    <DropdownMenuItem
      key={key}
      onSelect={() => {
        const now = Date.now();
        if (event.kind === "statusChanged") setStatus(event.status, event.reason);
        announce({ ...event, id: `n-${now}`, at: new Date(now).toISOString(), read: false, href });
      }}
    >
      {t(key)}
    </DropdownMenuItem>
  ));
}
