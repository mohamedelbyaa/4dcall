"use client";

import { createContext, use, type ReactNode } from "react";

/** The parts of the header that belong to a feature. */
type Tools = Record<"search" | "notifications" | "account", ReactNode>;

const HeaderTools = createContext<Tools | null>(null);

/**
 * Every page draws its own AppHeader, but the search, the notifications and the account menu are
 * features, and the layout must not import features. The app's layout passes them in here.
 */
export function HeaderToolsProvider({ children, ...tools }: Tools & { children: ReactNode }) {
  return <HeaderTools value={tools}>{children}</HeaderTools>;
}

export function HeaderTool({ name }: { name: keyof Tools }) {
  return use(HeaderTools)?.[name] ?? null;
}
