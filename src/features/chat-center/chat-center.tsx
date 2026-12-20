"use client";

import { Messages2 } from "@/components/icons";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { ContactPanel } from "@/components/panels/contact-panel";
import { ConversationList } from "@/components/panels/conversation-list";
import { ConversationThread } from "./conversation-thread";
import { filterConversations, type ListFilters } from "@/features/conversations/filter";
import type { Channel } from "@/features/conversations/types";
import {
  contactActivity,
  contactNotes,
  contactTickets,
  conversations as all,
  internalChats,
} from "./mock-data";

const initial: ListFilters = { view: "all", query: "", channel: "all", status: "all" };

/** Chat center 4.1–4.3: conversation list, unified thread, contact panel. */
export function ChatCenter() {
  const t = useTranslations("Chat");
  const [filters, setFilters] = useState(initial);
  const [selectedId, setSelectedId] = useState<string | null>(all[0]?.id ?? null);
  // Channel picked in the customer panel; the thread shows only that channel.
  const [channelFilter, setChannelFilter] = useState<Channel | null>(null);
  const selectConversation = (id: string) => {
    setSelectedId(id);
    setChannelFilter(null);
  };

  const visible = useMemo(() => filterConversations(all, filters), [filters]);
  const openCount = all.filter((c) => c.status !== "resolved").length;
  const selected = all.find((c) => c.id === selectedId) ?? null;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[290px_minmax(0,1fr)_378px] grid-rows-[minmax(0,1fr)] gap-1.5">
      <ConversationList
        conversations={visible}
        openCount={openCount}
        filters={filters}
        onFiltersChange={setFilters}
        selectedId={selectedId}
        onSelect={selectConversation}
      />
      {selected ? (
        <>
          <ConversationThread
            conversation={selected}
            channelFilter={channelFilter}
            onClearFilter={() => setChannelFilter(null)}
          />
          <ContactPanel
            key={selected.id}
            contact={selected.contact}
            tickets={contactTickets}
            internalChats={internalChats}
            notes={contactNotes}
            activity={contactActivity}
            selectedChannel={channelFilter}
            onChannelSelect={(ch) => setChannelFilter((cur) => (cur === ch ? null : ch))}
          />
        </>
      ) : (
        <div className="col-span-2 flex flex-col items-center justify-center gap-2 rounded-[32px] bg-surface p-8 text-center">
          <Messages2 className="size-6 text-text-muted" />
          <p className="text-sm font-medium text-text-strong">{t("thread.noneTitle")}</p>
          <p className="text-xs text-text-muted">{t("thread.noneBody")}</p>
        </div>
      )}
    </div>
  );
}
