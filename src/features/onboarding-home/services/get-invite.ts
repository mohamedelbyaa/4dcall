import type { Invite } from "../lib/auth";
import { invite } from "../data/mock-data";

// Stand-in for the token checks behind the links in emails (reads, on the server).
// Mock: the token "expired" shows the page of a link that no longer works.

export async function getInvite(token: string): Promise<Invite | null> {
  return token === "expired" ? null : invite;
}

export async function isResetTokenValid(token: string): Promise<boolean> {
  return token !== "expired";
}
