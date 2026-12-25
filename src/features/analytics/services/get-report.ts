import { areaAccessOf, getTeams, getViewer, type OrgViewer } from "@/features/organization";
import { builderData, exportFiles, savedReports, weeklyReport } from "../data/library";
import { agents, aiInsights, csat, customerStage, team } from "../data/people-reports";
import { agentSeeds, type Scope } from "../data/scope";
import {
  calls,
  channels,
  conversations,
  overview,
  serviceLevel,
  tickets,
} from "../data/work-reports";
import type { Filters } from "../lib/filters";
import { lastWeek, periodOf } from "../lib/numbers";
import type { AnalyticsData, AnalyticsPageData, Report, ReportTab } from "../lib/types";

// Stand-in for the reports API. The real one runs on the server too: it checks the role and counts
// only what this user may see, so a Supervisor's totals cover the own team.

const reports: Record<Exclude<ReportTab, "reports" | "weekly">, (scope: Scope) => Report | null> = {
  overview,
  calls,
  conversations,
  channels,
  tickets,
  "service-level": serviceLevel,
  team,
  agents,
  csat,
  "ai-insights": aiInsights,
  "customer-stage": customerStage,
};

export async function getAnalytics(
  tab: ReportTab,
  filters: Filters,
  as?: OrgViewer,
): Promise<AnalyticsData> {
  const viewer = as ?? (await getViewer());
  const reach = areaAccessOf(viewer.role, "analytics");
  const org = await getTeams(viewer);
  if (!reach.view || org.access === "none") return { access: "none" };

  const { now, timeZone } = org;
  const everything = reach.scope === "all";
  const allQueues = org.queues.map(({ id, name, team: owner }) => ({ id, name, team: owner }));
  // A queue outside the viewer's reach is the same as one that doesn't exist.
  const queue = allQueues.find((q) => q.id === filters.queue);
  const people = new Map(org.people.map((p) => [p.id, p]));
  const inTeam = (name: string | null) => !queue || queue.team === name;
  const scope: Scope = {
    period: periodOf(filters.range, now, timeZone),
    channel: filters.channel,
    queues: queue ? [queue] : allQueues,
    agents: agentSeeds.flatMap((seed) => {
      const p = people.get(seed.id);
      return p && inTeam(p.team) ? [{ ...seed, name: p.name, team: p.team }] : [];
    }),
    headcount: org.people.filter(
      (p) => p.role === "agent" && p.status === "active" && inTeam(p.team),
    ).length,
    whole: everything && !queue && !filters.channel && filters.range === "7d",
  };
  const names = new Map(org.people.map((p) => [p.id, p.name]));

  return {
    access: "view",
    viewer: { id: viewer.id, name: viewer.name },
    timeZone,
    now,
    period: scope.period,
    team: everything ? null : viewer.team,
    queues: allQueues.map(({ id, name }) => ({ id, name })),
    content: content(),
  };

  function content(): AnalyticsPageData["content"] {
    if (tab === "reports") {
      const mine = (x: { id: string }) => everything || x.id === viewer.id;
      return {
        tab,
        library: {
          saved: savedReports(names, now).filter((r) => mine(r.owner)),
          exports: exportFiles(names, now).filter((f) => mine(f.by)),
          builder: builderData(scope),
        },
      };
    }
    if (tab === "weekly") {
      // Written about the whole organization, so a Supervisor doesn't get it.
      const weekScope = {
        ...scope,
        period: lastWeek(now, timeZone),
        channel: null,
        queues: allQueues,
      };
      return { tab, weekly: everything ? weeklyReport(weekScope, names) : null };
    }
    return { tab, report: reports[tab](scope) };
  }
}
