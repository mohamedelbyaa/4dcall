"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { initialsOf } from "@/lib/initials";
import { formatPhone, phoneMatches } from "@/lib/phone";
import type { Requester } from "../lib/types";

const SHOWN = 5;

/** Picks the customer of a ticket that does not start from a conversation. */
export function RequesterField({
  value,
  options = [],
  onChange,
  error,
}: {
  value: Requester | null;
  options?: Requester[];
  onChange: (value: Requester | null) => void;
  error?: string;
}) {
  const t = useTranslations("Tickets");
  const id = useId();
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const found = text
    ? options
        .filter(
          (r) =>
            `${r.name} ${r.company} ${r.email}`.toLowerCase().includes(text) ||
            (r.phone && phoneMatches(r.phone, query)),
        )
        .slice(0, SHOWN)
    : [];

  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-1.5">
      <p id={id} className="text-body-xxs leading-[1.6] font-medium">
        {t("fields.customer")}
      </p>
      {value ? (
        <div className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2">
          <Customer r={value} />
          <Button type="button" variant="quiet" size="sm" onClick={() => onChange(null)}>
            {t("create.changeCustomer")}
          </Button>
        </div>
      ) : (
        <>
          <SearchInput
            label={t("create.searchCustomer")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            // Enter picks nothing here, and must not send the form either.
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            aria-invalid={error ? true : undefined}
            className="rounded-lg bg-surface dark:bg-surface"
          />
          {found.length > 0 && (
            <ul className="flex flex-col rounded-lg border border-line bg-surface p-1">
              {found.map((r) => (
                <li key={r.conversationId}>
                  <button
                    type="button"
                    onClick={() => onChange(r)}
                    className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-start outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <Customer r={r} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {/* A phone number matches from its third digit after the 0, so don't give up before that. */}
          {text.length > 3 && found.length === 0 && (
            <p role="status" className="text-micro text-text-muted">
              {t("create.noCustomer")}
            </p>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="text-micro text-negative">
          {error}
        </p>
      )}
    </div>
  );
}

function Customer({ r }: { r: Requester }) {
  const line = [r.company, r.phone && formatPhone(r.phone), r.email].filter(Boolean);
  return (
    <>
      <InitialsAvatar initials={initialsOf(r.name)} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-mini font-medium text-text-strong">
          <bdi>{r.name}</bdi>
        </span>
        <span className="block truncate text-micro text-text-muted">
          {line.map((part, i) => (
            <span key={i}>
              {i > 0 && " · "}
              <bdi>{part}</bdi>
            </span>
          ))}
        </span>
      </span>
    </>
  );
}
