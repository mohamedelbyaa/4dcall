"use client";

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { currentUserId, teammates } from "../../data/mock-data";
import { activeMentionQuery, insertMention, matchTeammates } from "../../lib/mentions";
import type { Teammate } from "../../lib/types";

/**
 * Text box with @mention support: typing "@" (or the @ button) opens the picker,
 * arrows move, Enter or Tab picks, Escape closes.
 * With maxHeight, a text area grows with its text up to that height, then scrolls.
 */
export function useMentionInput<T extends HTMLTextAreaElement | HTMLInputElement>({
  maxHeight,
}: { maxHeight?: number } = {}) {
  const ref = useRef<T>(null);
  const listId = useId();
  const [value, setValue] = useState("");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !maxHeight) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [value, maxHeight]);
  const [query, setQuery] = useState<{ start: number; query: string } | null>(null);
  const [active, setActive] = useState(0);

  const options: Teammate[] = query ? matchTeammates(teammates, query.query, currentUserId) : [];
  const open = query !== null;

  const sync = (text: string, caret: number) => {
    setValue(text);
    const q = activeMentionQuery(text, caret);
    setQuery(q);
    if (q?.query !== query?.query) setActive(0);
  };

  const pick = (m: Teammate) => {
    const el = ref.current;
    if (!el || !query) return;
    const caret = el.selectionStart ?? value.length;
    const next = insertMention(value, query.start, caret, m.name);
    setValue(next.text);
    setQuery(null);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(next.caret, next.caret);
    });
  };

  /** The @ button: add "@" at the caret and open the picker. */
  const openPicker = () => {
    const el = ref.current;
    if (!el) return;
    const caret = el.selectionStart ?? value.length;
    const needsSpace = caret > 0 && !/\s/.test(value[caret - 1]);
    const insert = `${needsSpace ? " " : ""}@`;
    const text = value.slice(0, caret) + insert + value.slice(caret);
    const nextCaret = caret + insert.length;
    sync(text, nextCaret);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextCaret, nextCaret);
    });
  };

  /** Put text (e.g. an emoji) at the caret and keep typing after it. */
  const insertText = (insert: string) => {
    const el = ref.current;
    const caret = el?.selectionStart ?? value.length;
    const text = value.slice(0, caret) + insert + value.slice(caret);
    const next = caret + insert.length;
    setValue(text);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(next, next);
    });
  };

  /** Returns true when the key was used by the picker. */
  const onKeyDown = (e: KeyboardEvent<T>): boolean => {
    if (!open) return false;
    if (e.key === "Escape") {
      e.preventDefault();
      setQuery(null);
      return true;
    }
    if (options.length === 0) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
      return true;
    }
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      pick(options[active]);
      return true;
    }
    return false;
  };

  const inputProps = {
    ref,
    value,
    onChange: (e: { target: T }) => sync(e.target.value, e.target.selectionStart ?? 0),
    onSelect: (e: { currentTarget: T }) => {
      const q = activeMentionQuery(value, e.currentTarget.selectionStart ?? 0);
      if (q?.start !== query?.start) setQuery(q);
    },
    onBlur: () => setQuery(null),
    role: "combobox" as const,
    "aria-expanded": open,
    "aria-controls": open ? listId : undefined,
    "aria-autocomplete": "list" as const,
    "aria-activedescendant":
      open && options[active] ? `${listId}-${options[active].id}` : undefined,
  };

  const reset = () => {
    setValue("");
    setQuery(null);
  };

  return {
    ref,
    value,
    setValue,
    reset,
    inputProps,
    onKeyDown,
    openPicker,
    insertText,
    picker: { id: listId, open, options, active, pick, setActive },
  };
}
