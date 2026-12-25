"use client";

import { format } from "date-fns";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import {
  assignments,
  conversations,
  currentUserId,
  internalChats,
  teammates,
} from "../data/mock-data";
import { mergeAccount, removeAccount, type AccountLink } from "./linked-accounts";
import { mentionedTeammates, splitMentions } from "./mentions";
import type {
  Assignee,
  Assignment,
  Channel,
  InternalChat,
  InternalChatMessage,
  Message,
} from "./types";

/** Composer tabs (Flow 05, EO1): same composer, three destinations. */
export type ComposerMode = "reply" | "note" | "chat";

/** What the panel over the customer sidebar shows. */
export type InternalPanel = { view: "list" } | { view: "chat"; chatId: string } | null;

/** A teammate's answer arriving in an internal chat while its panel is closed (IC5). */
export interface ChatReplyEvent {
  key: number;
  chatId: string;
  authorId: string;
  conversationId: string;
}

interface InternalState {
  /** Thread items per conversation, seeded from mock data (customer messages + notes + chat cards). */
  threads: Record<string, Message[]>;
  /** Customer accounts linked in this session, per conversation. */
  links: Record<string, AccountLink[]>;
  /** Who has each conversation. Missing = nobody yet. */
  assignments: Record<string, Assignment>;
  chats: InternalChat[];
  panel: InternalPanel;
  composerMode: ComposerMode;
  /** Note the agent is replying to (shows "Replying to …" in the composer). */
  replyTo: { conversationId: string; noteId: string } | null;
  lastReply: ChatReplyEvent | null;
  /** Where the agent dragged the internal chat panel, as an offset from its spot over the sidebar. null = docked. */
  panelOffset: { x: number; y: number } | null;
  /** Size the agent gave the panel by dragging its edges. null = default size. */
  panelSize: { width: number; height: number } | null;

  setPanelOffset: (offset: { x: number; y: number } | null) => void;
  setPanelSize: (size: { width: number; height: number } | null) => void;
  setComposerMode: (mode: ComposerMode) => void;
  openPanel: (panel: InternalPanel) => void;
  startReply: (conversationId: string, noteId: string) => void;
  cancelReply: () => void;
  /** Reply to the customer. Mock: only added to the thread, not sent to a provider yet. */
  sendReply: (conversationId: string, text: string, channel: Channel) => void;
  /** Adds a linked account and moves its messages into the thread. */
  addLink: (conversationId: string, link: AccountLink) => void;
  removeLink: (conversationId: string, accountId: string) => void;
  assign: (conversationId: string, to: Assignee | null) => void;
  /** Hands the conversation over and keeps following it. Returns what undoes it. */
  transfer: (conversationId: string, to: Assignee, note: string) => () => void;
  follow: (conversationId: string, following: boolean) => void;
  addNote: (conversationId: string, text: string) => void;
  editNote: (conversationId: string, noteId: string, text: string) => void;
  startChat: (conversationId: string, text: string) => void;
  sendChatMessage: (conversationId: string, chatId: string, text: string) => void;
  pinMessage: (conversationId: string, chatId: string, messageId: string) => void;
}

const now = () => format(new Date(), "HH:mm");
let seq = 0;
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++seq}`;
const NOTE_EDIT_WINDOW = 15 * 60_000;

/** Mock teammates answer a moment later, so the reply toast can be seen. Replaced by realtime events. */
const REPLY_DELAY = 2500;
const cannedReplies = ["On it, I'll update you here.", "Sure, checking now.", "Done \u2713"];

/** New chat title: the first message without its @mentions, cut to 40 characters. */
function chatTitle(text: string) {
  const plain = splitMentions(text, teammates)
    .filter((s) => s.type === "text")
    .map((s) => s.value)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 40 ? `${plain.slice(0, 39)}\u2026` : plain;
}

export const useInternal = create<InternalState>((set, get) => {
  const thread = (id: string) =>
    get().threads[id] ?? conversations.find((c) => c.id === id)?.messages ?? [];

  /** Simulate a reply from someone else in the chat. */
  const scheduleReply = (conversationId: string, chatId: string) => {
    setTimeout(() => {
      const chat = get().chats.find((c) => c.id === chatId);
      const authorId = chat?.memberIds.find((id) => id !== currentUserId);
      if (!chat || !authorId) return;
      const reply: InternalChatMessage = {
        id: uid("icm"),
        kind: "text",
        authorId,
        time: now(),
        text: cannedReplies[seq % cannedReplies.length],
      };
      const panel = get().panel;
      const seen = panel?.view === "chat" && panel.chatId === chatId;
      set((s) => ({
        chats: s.chats.map((c) =>
          c.id === chatId
            ? { ...c, messages: [...c.messages, reply], unread: seen ? 0 : c.unread + 1 }
            : c,
        ),
        lastReply: seen ? s.lastReply : { key: Date.now(), chatId, authorId, conversationId },
      }));
    }, REPLY_DELAY);
  };

  return {
    threads: {},
    links: {},
    assignments,
    chats: internalChats,
    panel: null,
    composerMode: "reply",
    replyTo: null,
    lastReply: null,
    panelOffset: null,
    panelSize: null,

    setPanelOffset: (panelOffset) => set({ panelOffset }),
    setPanelSize: (panelSize) => set({ panelSize }),

    setComposerMode: (composerMode) =>
      set((s) => ({ composerMode, replyTo: composerMode === "note" ? s.replyTo : null })),

    openPanel: (panel) =>
      set((s) => ({
        panel,
        // Opening a chat marks it read.
        chats:
          panel?.view === "chat"
            ? s.chats.map((c) => (c.id === panel.chatId ? { ...c, unread: 0 } : c))
            : s.chats,
      })),

    startReply: (conversationId, noteId) =>
      set({ replyTo: { conversationId, noteId }, composerMode: "note" }),
    cancelReply: () => set({ replyTo: null }),

    sendReply: (conversationId, text, channel) =>
      set((s) => ({
        threads: {
          ...s.threads,
          [conversationId]: [
            ...thread(conversationId),
            { id: uid("out"), kind: "out", channel, text, time: now() },
          ],
        },
      })),

    addLink: (conversationId, link) =>
      set((s) => ({
        links: { ...s.links, [conversationId]: [...(s.links[conversationId] ?? []), link] },
        threads: { ...s.threads, [conversationId]: mergeAccount(thread(conversationId), link) },
      })),

    removeLink: (conversationId, accountId) =>
      set((s) => ({
        links: {
          ...s.links,
          [conversationId]: (s.links[conversationId] ?? []).filter(
            (l) => l.account.id !== accountId,
          ),
        },
        threads: {
          ...s.threads,
          [conversationId]: removeAccount(thread(conversationId), accountId),
        },
      })),

    assign: (conversationId, to) =>
      set((s) => ({ assignments: { ...s.assignments, [conversationId]: { to } } })),

    transfer: (conversationId, to, note) => {
      const before = get().assignments[conversationId] ?? { to: null };
      const event: Message = {
        id: uid("transfer"),
        kind: "transfer",
        fromId: currentUserId,
        to,
        note,
        time: now(),
      };
      set((s) => ({
        assignments: {
          ...s.assignments,
          [conversationId]: { to, transferred: true, following: true },
        },
        threads: { ...s.threads, [conversationId]: [...thread(conversationId), event] },
      }));
      return () =>
        set((s) => ({
          assignments: { ...s.assignments, [conversationId]: before },
          threads: {
            ...s.threads,
            [conversationId]: thread(conversationId).filter((m) => m.id !== event.id),
          },
        }));
    },

    follow: (conversationId, following) =>
      set((s) => ({
        assignments: {
          ...s.assignments,
          [conversationId]: { ...(s.assignments[conversationId] ?? { to: null }), following },
        },
      })),

    addNote: (conversationId, text) => {
      const replyTo = get().replyTo;
      const items = thread(conversationId);
      const next: Message[] =
        replyTo?.conversationId === conversationId
          ? items.map((m) =>
              m.kind === "note" && m.id === replyTo.noteId
                ? {
                    ...m,
                    replies: [
                      ...(m.replies ?? []),
                      { id: uid("nr"), authorId: currentUserId, text, time: now() },
                    ],
                  }
                : m,
            )
          : [
              ...items,
              {
                id: uid("note"),
                kind: "note",
                authorId: currentUserId,
                text,
                time: now(),
                editableUntil: Date.now() + NOTE_EDIT_WINDOW,
              },
            ];
      set((s) => ({ threads: { ...s.threads, [conversationId]: next }, replyTo: null }));
    },

    editNote: (conversationId, noteId, text) =>
      set((s) => ({
        threads: {
          ...s.threads,
          [conversationId]: thread(conversationId).map((m) =>
            m.kind === "note" && m.id === noteId ? { ...m, text } : m,
          ),
        },
      })),

    startChat: (conversationId, text) => {
      const invited = mentionedTeammates(text, teammates).filter((m) => m.id !== currentUserId);
      if (invited.length === 0) return;
      const chatId = uid("ic");
      const chat: InternalChat = {
        id: chatId,
        conversationId,
        title: chatTitle(text) || invited[0].name,
        memberIds: [currentUserId, ...invited.map((m) => m.id)],
        unread: 0,
        messages: [{ id: uid("icm"), kind: "text", authorId: currentUserId, time: now(), text }],
      };
      set((s) => ({
        chats: [chat, ...s.chats],
        threads: {
          ...s.threads,
          [conversationId]: [
            ...thread(conversationId),
            { id: uid("icc"), kind: "internal-chat", chatId },
          ],
        },
        panel: { view: "chat", chatId },
        composerMode: "reply",
      }));
      scheduleReply(conversationId, chatId);
    },

    sendChatMessage: (conversationId, chatId, text) => {
      const chat = get().chats.find((c) => c.id === chatId);
      if (!chat) return;
      // Mentioning someone who is not in the chat adds them (IC3 "add a teammate").
      const added = mentionedTeammates(text, teammates).filter(
        (m) => !chat.memberIds.includes(m.id),
      );
      const system: InternalChatMessage[] = added.map((m) => ({
        id: uid("icm"),
        kind: "system",
        event: "member-added",
        actorId: currentUserId,
        memberId: m.id,
      }));
      const message: InternalChatMessage = {
        id: uid("icm"),
        kind: "text",
        authorId: currentUserId,
        time: now(),
        text,
      };
      set((s) => ({
        chats: s.chats.map((c) =>
          c.id === chatId
            ? {
                ...c,
                memberIds: [...c.memberIds, ...added.map((m) => m.id)],
                messages: [...c.messages, ...system, message],
              }
            : c,
        ),
      }));
      scheduleReply(conversationId, chatId);
    },

    pinMessage: (conversationId, chatId, messageId) => {
      const message = get()
        .chats.find((c) => c.id === chatId)
        ?.messages.find((m) => m.id === messageId);
      if (!message || message.kind !== "text") return;
      const items = thread(conversationId);
      if (items.some((m) => m.kind === "pinned-note" && m.id === `pin-${messageId}`)) return;
      const pinned: Message = {
        id: `pin-${messageId}`,
        kind: "pinned-note",
        authorId: message.authorId,
        text: message.text,
      };
      // The pinned note sits just above the chat card it came from.
      const at = items.findIndex((m) => m.kind === "internal-chat" && m.chatId === chatId);
      const next =
        at === -1 ? [...items, pinned] : [...items.slice(0, at), pinned, ...items.slice(at)];
      set((s) => ({ threads: { ...s.threads, [conversationId]: next } }));
    },
  };
});

/** Thread items for a conversation, with any replies, notes and chat cards added in this session. */
export function useThread(conversationId: string, fallback: Message[]): Message[] {
  return useInternal((s) => s.threads[conversationId] ?? fallback);
}

/** Internal chats about one customer. */
export function useConversationChats(conversationId: string): InternalChat[] {
  return useInternal(useShallow((s) => s.chats.filter((c) => c.conversationId === conversationId)));
}

const nobody: Assignment = { to: null };

export function useAssignment(conversationId: string): Assignment {
  return useInternal((s) => s.assignments[conversationId] ?? nobody);
}
