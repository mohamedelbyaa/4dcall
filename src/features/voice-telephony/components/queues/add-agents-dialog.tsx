"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyLine } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { Checkbox } from "@/components/ui/checkbox";
import type { QueueAgent } from "../../lib/queues";
import { AgentName } from "./agent-name";
import { AgentStateBadge } from "./agent-state-badge";

/** Pick one or more agents for a queue. */
export function AddAgentsDialog({
  agents,
  onAdd,
  onClose,
}: {
  /** The ones that can still be added. */
  agents: QueueAgent[];
  onAdd: (agentIds: string[]) => Promise<void>;
  onClose: () => void;
}) {
  const t = useTranslations("Queues.agents");
  const common = useTranslations("Common");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const text = search.trim().toLowerCase();
  const shown = agents.filter((a) =>
    `${a.name} ${a.skills.join(" ")}`.toLowerCase().includes(text),
  );

  return (
    <ConfirmDialog
      title={t("title")}
      body={t("body")}
      cancelLabel={common("cancel")}
      submitLabel={t("submit", { count: picked.length })}
      busyLabel={common("saving")}
      failedLabel={common("failed")}
      submitDisabled={picked.length === 0}
      onClose={onClose}
      onConfirm={() => onAdd(picked)}
    >
      <SearchInput
        variant="filled"
        label={t("search")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {shown.length === 0 ? (
        <EmptyLine>{t(agents.length ? "noResults" : "allIn")}</EmptyLine>
      ) : (
        <ul className="flex max-h-72 flex-col overflow-y-auto">
          {shown.map((a) => (
            <li key={a.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 hover:bg-surface-muted">
                <Checkbox
                  checked={picked.includes(a.id)}
                  onCheckedChange={(on) =>
                    setPicked((p) => (on ? [...p, a.id] : p.filter((id) => id !== a.id)))
                  }
                />
                <AgentName agent={a} />
                <AgentStateBadge state={a.state} />
              </label>
            </li>
          ))}
        </ul>
      )}
    </ConfirmDialog>
  );
}
