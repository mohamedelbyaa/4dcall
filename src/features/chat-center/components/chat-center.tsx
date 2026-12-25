"use client";

import { Messages2 } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { useTranslations } from "next-intl";
import { parseAsString, useQueryState } from "nuqs";
import { useMemo, useState } from "react";
import { conversations } from "../data/mock-data";
import { emptyFilters, filterConversations } from "../lib/filter";
import type { TicketSlots } from "../lib/current-conversation";
import { useInternal } from "../lib/internal-store";
import { withLinks } from "../lib/linked-accounts";
import { ConversationList } from "./conversation-list";
import { CustomerConversation } from "./customer-conversation";
import { useReplyToast } from "./internal-chat";

/** Chat center 4.1–4.3: conversation list (left), unified thread (middle), customer sidebar (right). */
export function ChatCenter({ tickets }: { tickets?: TicketSlots }) {
  const t = useTranslations("Chat");
  const links = useInternal((s) => s.links);
  const all = useMemo(() => conversations.map((c) => withLinks(c, links[c.id])), [links]);
  const [filters, setFilters] = useState(emptyFilters);
  // In the URL, so search, notifications and a teammate's link can open one conversation.
  const [selectedId, setSelectedId] = useQueryState(
    "conversation",
    parseAsString.withDefault(all[0]?.id ?? ""),
  );
  const openPanel = useInternal((s) => s.openPanel);
  useReplyToast((conversationId, chatId) => {
    setSelectedId(conversationId);
    // Open after the conversation switch has closed the old panel.
    setTimeout(() => openPanel({ view: "chat", chatId }));
  });

  const visible = useMemo(() => filterConversations(all, filters), [all, filters]);
  const openCount = all.filter((c) => c.status !== "resolved").length;
  const selected = conversations.find((c) => c.id === selectedId) ?? null;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[290px_minmax(0,1fr)_334px] grid-rows-[minmax(0,1fr)] gap-1.5">
      <ConversationList
        conversations={visible}
        openCount={openCount}
        filters={filters}
        onFiltersChange={setFilters}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      {selected ? (
        <CustomerConversation key={selected.id} conversation={selected} tickets={tickets} />
      ) : (
        <EmptyState
          icon={Messages2}
          title={t("thread.noneTitle")}
          description={t("thread.noneBody")}
          className="col-span-2 rounded-[20px] bg-surface"
        />
      )}
    </div>
  );
}
