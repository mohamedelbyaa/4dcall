"use client";

import { Messages2 } from "@/components/icons";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  contactActivity,
  contactNotes,
  contactTickets,
  conversations as all,
  internalChats,
} from "../data/mock-data";
import { emptyFilters, filterConversations } from "../lib/filter";
import type { Channel } from "../lib/types";
import { ContactSidebar } from "./contact-sidebar";
import { ConversationList } from "./conversation-list";
import { ConversationThread } from "./conversation-thread";

/** Chat center 4.1–4.3: conversation list (left), unified thread (middle), customer sidebar (right). */
export function ChatCenter() {
  const t = useTranslations("Chat");
  const [filters, setFilters] = useState(emptyFilters);
  const [selectedId, setSelectedId] = useState<string | null>(all[0]?.id ?? null);
  // Channel picked in the customer sidebar; the thread shows only that channel.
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
          <ContactSidebar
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
