"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import {
  LogoutCurve,
  MessageQuestion,
  Notification,
  TickCircle,
  Translate,
  User,
} from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { OrgViewer } from "@/features/organization";
import {
  breakReasons,
  useSoftphone,
  useStatusLocked,
  type AgentStatus,
} from "@/features/voice-telephony";
import { useNow } from "@/hooks/use-now";
import { getPathname, Link, usePathname } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { statusDot, useMicrophoneBlocked } from "../../hooks/use-status";
import { useProfileStore } from "../../lib/profile-store";
import { signOut } from "../../services/auth";
import { UserAvatar } from "./user-avatar";

const item = "h-10 gap-2.5 rounded-xl px-3 text-body-xxs";
const panel = "rounded-3xl p-2 shadow-[0_16px_48px_rgba(15,23,41,0.16)]";

/** Avatar with the status dot, and the menu behind it: status, profile, language (Figma P1, P3). */
export function AccountMenu({ viewer }: { viewer: OrgViewer }) {
  const t = useTranslations("AccountMenu");
  const role = useTranslations("Organization.roles.names");
  const statusName = useTranslations("Softphone.status");
  const locale = useLocale();
  const pathname = usePathname();
  const personal = useProfileStore((s) => s.personal);
  const status = useSoftphone((s) => s.status);
  const reason = useSoftphone((s) => s.breakReason);
  const setStatus = useSoftphone((s) => s.setStatus);
  const locked = useStatusLocked();
  const micBlocked = useMicrophoneBlocked();
  const name = personal?.fullName ?? viewer.name;
  const photo = personal?.photo ?? null;
  const leave = async () => {
    await signOut();
    // A full page load, so nothing this person saw stays in memory for the next one.
    window.location.assign(getPathname({ href: "/sign-in", locale }));
  };

  const statusItem = (key: AgentStatus, disabled: boolean, hint?: string) => (
    <DropdownMenuItem
      className={cn(item, hint && "h-auto min-h-10 py-1.5")}
      disabled={disabled}
      onSelect={(e) => {
        // Stay open, so the change is seen where it was made.
        e.preventDefault();
        if (key !== status) setStatus(key);
      }}
    >
      <Dot status={key} />
      <span className="flex min-w-0 flex-1 flex-col">
        {statusName(key)}
        {hint && <span className="text-micro text-text-muted">{hint}</span>}
      </span>
      {key === status && <Current />}
    </DropdownMenuItem>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-tour="status"
        aria-label={t("button", { name, status: statusName(status) })}
        className="relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <UserAvatar name={name} photo={photo} className="size-8 text-xs" />
        <span
          className={cn(
            "absolute -end-0.5 -bottom-0.5 size-3 rounded-full border-2 border-page",
            statusDot[status],
          )}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        className={cn(panel, "w-[300px]")}
      >
        <div className="flex items-center gap-3 px-3 pt-2 pb-3">
          <UserAvatar name={name} photo={photo} className="size-10 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              <bdi>{name}</bdi>
            </p>
            <p className="truncate text-micro text-text-muted">
              {role(viewer.role)}
              {viewer.team && (
                <>
                  {" "}
                  · <bdi>{viewer.team}</bdi>
                </>
              )}
            </p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 text-micro font-medium text-text-muted uppercase">
            {t("status")}
          </DropdownMenuLabel>
          {statusItem(
            "available",
            locked || micBlocked,
            micBlocked ? t("microphoneBlocked") : undefined,
          )}
          {statusItem("busy", locked)}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className={item} disabled={locked}>
              <Dot status="break" />
              <span className="min-w-0 flex-1 truncate">
                {statusName("break")}
                {status === "break" && reason && (
                  <span className="text-text-muted"> · {t(`reasons.${reason}`)}</span>
                )}
              </span>
              {status === "break" && <Current />}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className={cn(panel, "w-48")}>
              <DropdownMenuLabel className="px-3 text-micro font-medium text-text-muted">
                {t("breakReason")}
              </DropdownMenuLabel>
              {breakReasons.map((r) => (
                <DropdownMenuItem key={r} className={item} onSelect={() => setStatus("break", r)}>
                  <span className="flex-1">{t(`reasons.${r}`)}</span>
                  {status === "break" && reason === r && (
                    <TickCircle className="size-4 text-accent-text" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          {statusItem("offline", locked)}
          <DropdownMenuItem className={item} disabled>
            <Dot status="acw" />
            <span className="flex-1">{statusName("acw")}</span>
            {status === "acw" ? <Current /> : <span className="text-micro">{t("automatic")}</span>}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <MenuLink href="/profile" icon={<User />}>
          {t("profile")}
        </MenuLink>
        <MenuLink href="/profile/notifications" icon={<Notification />}>
          {t("notificationSettings")}
        </MenuLink>
        <MenuLink href="/help" icon={<MessageQuestion />}>
          {t("help")}
        </MenuLink>
        <DropdownMenuGroup
          aria-label={t("language")}
          className="flex h-10 items-center gap-2.5 px-3"
        >
          <Translate className="size-4 text-text-muted" />
          <span className="flex-1 text-body-xxs">{t("language")}</span>
          <span className="flex rounded-lg bg-surface-muted p-0.5">
            {locales.map((l) => (
              <DropdownMenuItem
                key={l}
                asChild
                className={cn(
                  "rounded-md px-2.5 py-1 text-mini",
                  l === locale ? "bg-surface font-medium shadow-xs" : "text-text-muted",
                )}
              >
                <Link
                  href={pathname}
                  locale={l}
                  lang={l}
                  aria-current={l === locale ? "true" : undefined}
                >
                  {l === "ar" ? "عربي" : "EN"}
                </Link>
              </DropdownMenuItem>
            ))}
          </span>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className={cn(item, "text-negative")}
          // Not in the middle of a call.
          disabled={locked}
          onSelect={() => void leave()}
        >
          <LogoutCurve className="text-negative rtl:-scale-x-100" />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <DropdownMenuItem asChild className={item}>
      <Link href={href}>
        {icon}
        {children}
      </Link>
    </DropdownMenuItem>
  );
}

function Dot({ status }: { status: AgentStatus }) {
  return <span className={cn("size-2 shrink-0 rounded-full", statusDot[status])} />;
}

/** ✓ and how long. The time shows once the status changed in this visit. */
function Current() {
  const t = useTranslations("AccountMenu");
  const since = useSoftphone((s) => s.statusSince);
  return (
    <span className="flex items-center gap-1.5 text-micro text-text-muted">
      {since !== null && <Timer key={since} since={since} />}
      <TickCircle className="size-4 text-accent-text" />
      <span className="sr-only">{t("current")}</span>
    </span>
  );
}

function Timer({ since }: { since: number }) {
  // The menu only ever opens in the browser, so its own clock is safe to read.
  const [opened] = useState(() => Date.now());
  const now = useNow(opened, 1000);
  return <bdi className="tabular-nums">{formatDuration((now - since) / 1000)}</bdi>;
}
