"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Conversation } from "./types";

/** The customer on screen, for parts that other modules put into the thread and the sidebar. */
export const CurrentConversation = createContext<Conversation | null>(null);

export function useCurrentConversation(): Conversation {
  const conversation = useContext(CurrentConversation);
  if (!conversation)
    throw new Error("useCurrentConversation needs a CustomerConversation above it");
  return conversation;
}

/**
 * The places the Tickets module fills. The Chat center doesn't import that module: the route
 * passes these in, and each part reads its customer with useCurrentConversation.
 */
export interface TicketSlots {
  /** In the line under the customer's name. */
  status?: ReactNode;
  /** Button of the thread header. */
  create?: ReactNode;
  /** Section of the customer sidebar. */
  list?: ReactNode;
}
