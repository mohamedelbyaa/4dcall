import { z } from "zod";
import type { ConnectInput } from "./types";

/** Messages are keys under "Channels.connect.errors". */
export const connectSchema = z.object({
  name: z.string().trim().min(1, "required"),
  pageId: z.string().trim().min(1, "required").regex(/^\d+$/, "pageIdDigits"),
  token: z.string().trim().min(1, "required"),
}) satisfies z.ZodType<ConnectInput>;

/** "EAAG…Zx9" with the middle hidden. Short values are hidden completely. */
export function maskToken(token: string): string {
  const dots = "•".repeat(24);
  return token.length < 12 ? dots : `${token.slice(0, 4)}${dots}${token.slice(-3)}`;
}
