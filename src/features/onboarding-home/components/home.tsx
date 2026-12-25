import type { HomeData } from "../lib/types";
import { AdminHome } from "./admin-home";
import { AgentHome } from "./agent-home/agent-home";
import { SupervisorHome } from "./supervisor-home/supervisor-home";

/** The landing page of the signed-in user's role (D-025). */
export function Home({ data, orgName }: { data: HomeData; orgName: string }) {
  if (data.role === "supervisor") return <SupervisorHome data={data.live} />;
  if (data.role === "agent") return <AgentHome data={data.agent} />;
  return <AdminHome data={data.admin} orgName={orgName} />;
}
