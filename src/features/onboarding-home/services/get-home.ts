import { getPlanUsage } from "@/features/account";
import { getViewer } from "@/features/organization";
import { getLive } from "@/features/supervisor-quality";
import { getTickets, isDone, slaOf } from "@/features/tickets";
import { adminHome, agentHomeAt } from "../data/mock-data";
import type { AdminHomeData, HomeData } from "../lib/types";

// Stand-in for the home API. The server picks the page from the signed-in user's role, so nobody
// receives another role's numbers.

export async function getAdminHome(): Promise<AdminHomeData> {
  return { ...adminHome, plan: await getPlanUsage(adminHome.timeZone) };
}

/** `as` = look at another role's page; only a development build listens to it. */
export async function getHome(as?: unknown): Promise<HomeData> {
  const viewer = await getViewer(as);
  if (viewer.role === "supervisor") {
    const live = await getLive(viewer);
    if (live.access === "none") throw new Error("Not allowed");
    return { role: "supervisor", live };
  }
  if (viewer.role === "agent") {
    // Tickets keep their own list of teammates until there is one users API.
    const data = await getTickets({
      id: viewer.id.replace("ag-", ""),
      name: viewer.name,
      team: viewer.team ?? "",
      role: "agent",
    });
    if (data.access === "none") throw new Error("Not allowed");
    const { now, timeZone } = data;
    const mine = data.tickets.filter((t) => t.assigneeId === data.viewer.id && !isDone(t.status));
    const tickets = mine.sort((a, b) => slaOf(a, now).due.localeCompare(slaOf(b, now).due));
    return { role: "agent", agent: { viewer, timeZone, now, tickets, ...agentHomeAt(now) } };
  }
  return { role: "admin", admin: await getAdminHome() };
}
