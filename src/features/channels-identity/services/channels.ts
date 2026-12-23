import { channelHub } from "../data/mock-data";
import type { ChannelHubData, ConnectInput, ConnectResult } from "../lib/types";

// Stand-in for the channels API. Same signatures as the real calls will have.

/** Async so the route shows its loading state like it will with real data. */
export async function getChannelHub(): Promise<ChannelHubData> {
  return channelHub;
}

/**
 * Mock: no request leaves the browser. Page access tokens start with "EAA", so anything
 * else is rejected like Meta would. The real call must run on the server: validate the
 * input again, check the "connect" permission, and store the token encrypted.
 */
export async function connectChannel(input: ConnectInput): Promise<ConnectResult> {
  await new Promise((done) => setTimeout(done, 1500));
  if (!input.token.startsWith("EAA")) return { ok: false, reason: "tokenRejected" };
  if (input.token.endsWith("expired")) {
    return { ok: false, reason: "tokenRejected", expiredOn: "2026-11-20T12:00:00+03:00" };
  }
  return { ok: true, pageName: "Northstar Services", team: "Customer care" };
}
