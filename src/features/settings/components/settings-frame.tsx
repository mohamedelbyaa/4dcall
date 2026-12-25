"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogError } from "@/components/shared/dialog-parts";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import type { SettingsSection } from "@/features/organization";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "../lib/store";
import type { LoadedSettings } from "../lib/types";

const action = "h-10 rounded-xl px-4";

/** What the bar at the bottom needs from useSection. */
interface Saving {
  dirty: boolean;
  state: "idle" | "busy" | "failed";
  cancel: () => void;
  save: () => Promise<boolean>;
}

/** Title, the list of settings pages, the page itself, and the bar that saves it. */
export function SettingsFrame({
  data,
  section,
  saving,
  invalid,
  onSave,
  children,
}: {
  data: LoadedSettings;
  section: SettingsSection | "overview";
  saving?: Saving;
  /** Why it can't be saved yet. */
  invalid?: string;
  /** Asks something first instead of saving at once. */
  onSave?: () => void;
  children: ReactNode;
}) {
  const t = useTranslations("Settings");
  const common = useTranslations("Common");
  const busy = saving?.state === "busy";
  const save = async () => {
    if (await saving?.save()) toast.custom(() => <ActionToast title={t("saved")} />);
  };
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t(`sections.${section}.title`)}
        subtitle={t(`sections.${section}.subtitle`)}
        actions={
          data.access === "manage" && (
            <Button asChild variant="outline" className={action}>
              <Link href="/organization/audit?area=settings">{t("auditLog")}</Link>
            </Button>
          )
        }
      />
      <div className="grid items-start gap-3 lg:grid-cols-[230px_minmax(0,1fr)]">
        <SettingsNav data={data} section={section} />
        <div className="flex min-w-0 flex-col gap-3">{children}</div>
      </div>
      {saving?.dirty && (
        <div
          role="region"
          aria-label={t("unsaved")}
          className="sticky bottom-5 z-20 flex flex-wrap items-center gap-3 self-start rounded-2xl border border-line bg-surface p-3 ps-4 shadow-md"
        >
          <p className="max-w-md min-w-0 text-mini text-text-muted">{invalid ?? t("applies")}</p>
          {saving.state === "failed" && <DialogError>{common("failed")}</DialogError>}
          <Button variant="outline" className={action} disabled={busy} onClick={saving.cancel}>
            {common("cancel")}
          </Button>
          <Button
            className={action}
            disabled={busy || invalid !== undefined}
            onClick={onSave ?? save}
          >
            {busy ? common("saving") : t("save")}
          </Button>
        </div>
      )}
    </div>
  );
}

function SettingsNav({
  data,
  section,
}: {
  data: LoadedSettings;
  section: SettingsSection | "overview";
}) {
  const t = useTranslations("Settings");
  const drafts = useSettingsStore((s) => s.drafts);
  const pages =
    data.access === "manage" ? (["overview", ...data.sections] as const) : data.sections;
  return (
    <nav
      aria-label={t("nav")}
      className="flex gap-1 overflow-x-auto rounded-[32px] bg-surface p-2.5 lg:sticky lg:top-5 lg:flex-col"
    >
      {pages.map((page) => (
        <Link
          key={page}
          href={page === "overview" ? "/settings" : `/settings/${page}`}
          aria-current={page === section ? "page" : undefined}
          className={cn(
            "flex h-10 shrink-0 items-center justify-between gap-2 rounded-2xl px-3.5 text-body-xxs whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
            page === section
              ? "bg-surface-muted font-medium text-accent-text"
              : "text-text-strong hover:bg-surface-muted",
          )}
        >
          {t(`sections.${page}.title`)}
          {page !== "overview" && drafts[page] && (
            <span className="size-1.5 shrink-0 rounded-full bg-warning">
              <span className="sr-only">{t("unsaved")}</span>
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
