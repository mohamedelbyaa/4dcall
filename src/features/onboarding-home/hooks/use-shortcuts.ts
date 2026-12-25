"use client";

import { useEffect, useRef } from "react";
import { usePalette } from "../lib/palette-store";
import { readKeys, type Shortcut } from "../lib/search";

/** How long the second key of "N T" may take. */
const PAUSE = 1000;

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.closest("input, textarea, select, [role=combobox]") !== null);

/** A menu or dialog has the keyboard for itself. */
const covered = () =>
  document.querySelector("[role=dialog], [role=alertdialog], [role=menu], [role=listbox]") !== null;

/** ⌘K opens the search; the commands' own keys work while nothing is being typed. */
export function useShortcuts(commands: Partial<Record<Shortcut, () => void>>) {
  const latest = useRef(commands);
  useEffect(() => {
    latest.current = commands;
  });

  useEffect(() => {
    let pressed: string[] = [];
    let last = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.code === "KeyK") {
        e.preventDefault();
        const { open, show, close } = usePalette.getState();
        return open ? close() : show();
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || typing(e.target) || covered()) {
        pressed = [];
        return;
      }
      const enabled = Object.keys(latest.current) as Shortcut[];
      const before = e.timeStamp - last < PAUSE ? pressed : [];
      last = e.timeStamp;
      pressed = [...before, e.code];
      let meaning = readKeys(pressed, enabled);
      // "N C" is no command, but its C may start one.
      if (meaning === null && before.length > 0) {
        pressed = [e.code];
        meaning = readKeys(pressed, enabled);
      }
      if (meaning === "partial") return;
      pressed = [];
      if (meaning) {
        e.preventDefault();
        latest.current[meaning]?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
