"use client";

import { useLocale } from "next-intl";
import type { OrgViewer } from "@/features/organization";
import { useSoftphone, useStatusLocked } from "@/features/voice-telephony";
import { usePathname, useRouter } from "@/i18n/navigation";
import { usePalette } from "../lib/palette-store";
import type { Shortcut } from "../lib/search";
import { useMicrophoneBlocked } from "./use-status";

/** What each command does. Missing = this user can't do it now. */
export function useCommands(viewer: OrgViewer): Partial<Record<Shortcut, () => void>> {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const locked = useStatusLocked();
  const micBlocked = useMicrophoneBlocked();
  const { dispatch, setStatus } = useSoftphone.getState();
  const { show, close } = usePalette.getState();
  const closing = (action: () => void) => () => {
    close();
    action();
  };
  return {
    newTicket: closing(() => router.push("/tickets?new=true")),
    call: closing(() => dispatch({ type: "openNewCall", tab: "keypad" })),
    ...(!locked && {
      ...(!micBlocked && { available: closing(() => setStatus("available")) }),
      break: () => show("break"),
    }),
    // Only agents have a page of their own numbers.
    ...(viewer.role === "agent" && {
      stats: closing(() => router.push(`/agents/${viewer.id}`)),
    }),
    language: closing(() => router.replace(pathname, { locale: locale === "ar" ? "en" : "ar" })),
  };
}
