"use client";

import { useTranslations } from "next-intl";
import { useState, type ComponentProps, type ReactNode } from "react";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const fieldClass = "h-11 rounded-xl";
export const linkClass =
  "rounded-md font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50";

export function AuthTitle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-h5 leading-tight font-medium">{title}</h1>
      <p className="text-body-xxs text-text-muted">{children}</p>
    </div>
  );
}

/** One request at a time. `null` = it did not go through, and `failed` says so. */
export function useRequest() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const send = async <T,>(request: () => Promise<T>): Promise<{ value: T } | null> => {
    setBusy(true);
    setFailed(false);
    try {
      return { value: await request() };
    } catch {
      setFailed(true);
      return null;
    } finally {
      setBusy(false);
    }
  };
  return { busy, failed, send };
}

export function SubmitButton({
  busy,
  className,
  children,
}: {
  busy: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className={cn("h-11 w-full rounded-xl", className)}
    >
      {children}
    </Button>
  );
}

export function Message({
  tone,
  children,
}: {
  tone: "negative" | "positive" | "info";
  children: ReactNode;
}) {
  return (
    <p
      role={tone === "negative" ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-3 py-2.5 text-mini",
        tone === "negative" && "border-negative-line bg-negative-bg text-negative",
        tone === "positive" && "border-positive-line bg-positive-bg text-positive",
        tone === "info" && "border-accent-text text-accent-text",
      )}
    >
      {children}
    </p>
  );
}

export function RequestFailed() {
  const t = useTranslations("Auth");
  return <Message tone="negative">{t("failed")}</Message>;
}

/** A password that says when Caps Lock is on. */
export function PasswordField({ error, ...props }: ComponentProps<typeof FormField>) {
  const t = useTranslations("Auth");
  const [caps, setCaps] = useState(false);
  const track = (e: React.KeyboardEvent) => setCaps(e.getModifierState("CapsLock"));
  return (
    <FormField
      {...props}
      type="password"
      className={fieldClass}
      onKeyDown={track}
      onKeyUp={track}
      onBlur={() => setCaps(false)}
      hint={caps ? t("capsLock") : undefined}
      error={
        error && caps ? (
          <>
            {error} {t("capsLock")}
          </>
        ) : (
          error
        )
      }
    />
  );
}

const WAIT = 45_000;

/** "Resend in 0:45", then a button. `sentAt` = when the last one went out, in ms. */
export function Resend({ sentAt, onResend }: { sentAt: number; onResend: () => Promise<boolean> }) {
  const t = useTranslations("Auth");
  const [last, setLast] = useState(sentAt);
  const [busy, setBusy] = useState(false);
  const now = useNow(sentAt, 1000);
  const left = Math.ceil((last + WAIT - now) / 1000);
  if (left > 0) {
    return (
      <span className="tabular-nums">
        {last !== sentAt && <span role="status">{t("resent")} </span>}
        {t("resendIn", { time: formatDuration(left) })}
      </span>
    );
  }
  return (
    <button
      type="button"
      className={linkClass}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        if (await onResend()) setLast(Date.now());
        setBusy(false);
      }}
    >
      {t("resend")}
    </button>
  );
}

export function BackToSignIn() {
  const t = useTranslations("Auth");
  return (
    <Link href="/sign-in" className={cn(linkClass, "self-start text-body-xxs")}>
      <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
        ←
      </span>{" "}
      {t("backToSignIn")}
    </Link>
  );
}

/** A link from an email that was used or is too old. */
export function DeadLink({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <>
      <AuthTitle title={title}>{body}</AuthTitle>
      {children}
      <BackToSignIn />
    </>
  );
}
