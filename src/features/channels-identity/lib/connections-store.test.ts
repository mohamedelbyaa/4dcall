import { describe, expect, it } from "vitest";
import { withConnections } from "./connections-store";
import type { HubChannel } from "./types";

const channels: HubChannel[] = [
  { kind: "voice", status: "healthy", connectable: false },
  { kind: "messenger", status: "notConnected", connectable: true },
];

describe("withConnections", () => {
  it("turns only the connected channel live, with the name the admin gave it", () => {
    const [voice, messenger] = withConnections(channels, { messenger: "Northstar" });
    expect(voice).toBe(channels[0]);
    expect(messenger).toMatchObject({
      status: "healthy",
      detail: { key: "connectedAs", name: "Northstar" },
    });
  });
});
