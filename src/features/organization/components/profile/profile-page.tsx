"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { FactRow } from "@/components/shared/fact-row";
import { FormField } from "@/components/shared/form-field";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Link } from "@/i18n/navigation";
import { daysAgo, formatDate, formatNumber, formatTime } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import {
  useStoredAccount,
  useStoredAudit,
  useStoredPeople,
  useStoredProfile,
  useStoredTeams,
} from "../../hooks/use-organization";
import { seatsUsed } from "../../lib/people";
import type { ProfileData } from "../../lib/types";
import { cancelDeletion, requestDeletion, transferOwnership } from "../../services/organization";
import { PersonName } from "../person-name";
import { useAuditText } from "../use-audit-text";
import { EditProfileDialog } from "./edit-profile-dialog";
import { useProfileValues } from "./use-profile-values";

/** 18.1 Organization profile (Figma 628:60326). */
export function OrgProfilePage({ data, tabs }: { data: ProfileData; tabs: ReactNode }) {
  const t = useTranslations("Organization.profile");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Profile data={data} tabs={tabs} />;
}

function Profile({
  data,
  tabs,
}: {
  data: Exclude<ProfileData, { access: "none" }>;
  tabs: ReactNode;
}) {
  const t = useTranslations("Organization.profile");
  const org = useTranslations("Organization");
  const locale = useLocale();
  const profile = useStoredProfile(data.profile);
  const account = useStoredAccount(data.account);
  const people = useStoredPeople(data.people);
  const teams = useStoredTeams(data.teams);
  const audit = useStoredAudit(data.audit);
  const values = useProfileValues();
  const auditText = useAuditText();
  const [editing, setEditing] = useState(false);

  const owner = people.find((p) => p.role === "owner");
  const isOwner = owner?.id === data.viewer.id;
  const active = people.filter((p) => p.status === "active").length;
  const invited = people.filter((p) => p.status === "invited").length;
  const week = audit.filter((e) => data.now - Date.parse(e.at) < 7 * 86_400_000).length;
  const when = (iso: string) => {
    const days = daysAgo(iso, new Date(data.now), data.timeZone);
    const day =
      days <= 0
        ? org("audit.today")
        : days === 1
          ? org("audit.yesterday")
          : formatDate(iso, locale, data.timeZone);
    return t("when", { day, time: formatTime(iso, data.timeZone) });
  };

  const facts: [string, ReactNode][] = [
    [t("fields.website"), <bdi key="w">{profile.website}</bdi>],
    [t("fields.supportEmail"), <bdi key="e">{profile.supportEmail}</bdi>],
    [t("fields.industry"), values.industry(profile.industry)],
    [t("fields.country"), values.country(profile.country)],
    [t("fields.timeZone"), values.timeZone(profile.timeZone)],
    [t("fields.workWeek"), values.workWeek(profile.workWeek)],
    [t("fields.currency"), values.currency(profile.currency)],
    [t("fields.language"), values.language(profile.language)],
    [t("fields.dateFormat"), values.dateFormat(profile.dateFormat)],
  ];

  const areas = [
    {
      key: "users",
      href: "/organization/users",
      count: people.length,
      note: t("areas.usersNote", { active, invited }),
    },
    {
      key: "teams",
      href: "/organization/teams",
      count: teams.length,
      note: teams
        .slice(0, 3)
        .map((team) => team.name)
        .join(org("separator")),
    },
    {
      key: "queues",
      href: "/organization/queues",
      count: data.queues.total,
      note: t("areas.queuesNote", { count: data.queues.short }),
    },
    { key: "roles", href: "/organization/roles", count: 4, note: t("areas.rolesNote") },
    {
      key: "channels",
      href: "/channels",
      count: data.channels.connected.length,
      note: data.channels.connected.map((c) => values.channel(c)).join(org("separator")),
    },
    { key: "audit", href: "/organization/audit", count: week, note: t("areas.auditNote") },
  ] as const;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={org("title")}
        subtitle={t("subtitle", {
          name: profile.name,
          country: values.country(profile.country),
          timeZone: values.timeZone(profile.timeZone),
        })}
      />
      {tabs}
      <div className="grid items-start gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="flex min-w-0 flex-col gap-4">
          <SectionCard
            title={t("company.title")}
            subtitle={t("company.subtitle", { name: profile.publicName })}
            action={
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={() => setEditing(true)}
              >
                {t("edit.open")}
              </Button>
            }
          >
            <div className="flex items-center gap-4">
              <InitialsAvatar
                initials={initialsOf(profile.name)}
                size="lg"
                className="rounded-2xl text-accent-text"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-heading text-h7 font-semibold break-words text-text-strong">
                  <bdi>{profile.name}</bdi>
                </p>
                <p className="text-mini text-text-muted">
                  {t("company.line", {
                    name: profile.publicName,
                    industry: values.industry(profile.industry),
                    size: values.size(profile.size),
                  })}
                </p>
              </div>
            </div>
            {profile.description && (
              <p className="text-mini text-text-default" dir="auto">
                {profile.description}
              </p>
            )}
            <dl className="grid gap-x-4 gap-y-5 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-3">
              {facts.map(([label, value]) => (
                <div key={label} className="flex min-w-0 flex-col gap-1">
                  <dt className="text-micro text-text-muted">{label}</dt>
                  <dd className="truncate text-body-xxs font-medium text-text-strong">{value}</dd>
                </div>
              ))}
            </dl>
          </SectionCard>
          <SectionCard
            title={t("areas.title", { name: profile.publicName })}
            subtitle={t("areas.subtitle")}
          >
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {areas.map((area) => (
                <li
                  key={area.key}
                  className="relative flex flex-col gap-1 rounded-3xl bg-surface-muted p-4 hover:ring-1 hover:ring-line-strong"
                >
                  <p className="font-heading text-h5 leading-none font-semibold">
                    {formatNumber(area.count)}
                  </p>
                  <p className="text-body-xxs font-medium">{t(`areas.${area.key}`)}</p>
                  <p className="truncate text-micro text-text-muted">{area.note}</p>
                  <Link
                    href={area.href}
                    className="mt-2 text-mini font-medium text-accent-text outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
                  >
                    {t(`areas.open.${area.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <SectionCard title={org("roles.names.owner")} subtitle={t("owner.subtitle")}>
            {owner && <PersonName name={owner.name} note={owner.email} />}
            {isOwner && (
              <TransferOwnership
                admins={people.filter((p) => p.role === "admin" && p.status === "active")}
              />
            )}
          </SectionCard>
          <SectionCard title={org("title")} subtitle={t("account.subtitle")}>
            <dl>
              <FactRow label={t("account.id")}>
                <bdi>{account.id}</bdi>
              </FactRow>
              <FactRow label={t("account.address")}>
                <bdi>{account.address}</bdi>
              </FactRow>
              <FactRow label={t("account.plan")}>
                {t("account.planValue", {
                  plan: account.plan,
                  used: seatsUsed(people),
                  seats: account.seats,
                })}
              </FactRow>
              <FactRow label={t("account.created")}>
                {t.rich("account.createdValue", {
                  date: formatDate(account.createdAt, locale, data.timeZone),
                  name: account.createdBy,
                  bdi: (chunks) => <bdi>{chunks}</bdi>,
                })}
              </FactRow>
            </dl>
          </SectionCard>
          <SectionCard
            title={t("recent.title")}
            subtitle={t("recent.subtitle")}
            action={
              <Button asChild variant="outline" size="sm" className="rounded-lg">
                <Link href="/organization/audit">{t("recent.all")}</Link>
              </Button>
            }
          >
            <ul className="flex flex-col">
              {audit.slice(0, 4).map((e) => (
                <li
                  key={e.id}
                  className="flex flex-col gap-1 border-b border-line py-2.5 first:pt-0 last:border-b-0 last:pb-0"
                >
                  <p className="text-mini font-medium text-text-strong">
                    {auditText.title(e)} · <bdi>{auditText.detail(e)}</bdi>
                  </p>
                  <p className="text-micro text-text-muted">{when(e.at)}</p>
                </li>
              ))}
            </ul>
          </SectionCard>
          {isOwner && (
            <DangerZone
              name={profile.name}
              deleteOn={account.deleteOn && formatDate(account.deleteOn, locale, data.timeZone)}
            />
          )}
        </div>
      </div>
      {editing && <EditProfileDialog profile={profile} onClose={() => setEditing(false)} />}
    </div>
  );
}

function TransferOwnership({ admins }: { admins: { id: string; name: string }[] }) {
  const t = useTranslations("Organization.profile.transfer");
  const common = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="self-start rounded-lg"
        disabled={admins.length === 0}
        onClick={() => setOpen(true)}
      >
        {t("open")}
      </Button>
      {admins.length === 0 && <p className="text-micro text-text-muted">{t("noAdmins")}</p>}
      {open && (
        <ConfirmDialog
          destructive
          title={t("title")}
          body={t("body")}
          cancelLabel={common("cancel")}
          submitLabel={t("open")}
          busyLabel={common("saving")}
          failedLabel={common("failed")}
          submitDisabled={!to}
          onConfirm={async () => {
            await transferOwnership(to);
            setOpen(false);
            toast.custom(() => <ActionToast title={t("done")} body={t("doneBody")} />);
          }}
          onClose={() => setOpen(false)}
        >
          <SelectField
            label={t("to")}
            value={to}
            placeholder={t("pick")}
            options={admins.map((a) => ({ value: a.id, label: a.name }))}
            onChange={setTo}
          />
        </ConfirmDialog>
      )}
    </>
  );
}

function DangerZone({ name, deleteOn }: { name: string; deleteOn: string | null }) {
  const t = useTranslations("Organization.profile.danger");
  const common = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const keep = async () => {
    setCancelling(true);
    try {
      await cancelDeletion();
      toast.custom(() => <ActionToast title={t("kept")} />);
    } catch {
      toast.custom(() => <ActionToast title={common("failed")} />);
    } finally {
      setCancelling(false);
    }
  };
  return (
    <SectionCard title={t("title")} subtitle={t("subtitle")}>
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-mini font-medium text-text-strong">{t("delete")}</p>
          <p className="text-micro text-text-muted">
            {deleteOn ? t("scheduled", { date: deleteOn }) : t("body")}
          </p>
        </div>
        {deleteOn ? (
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={cancelling}
            onClick={keep}
          >
            {t("keep")}
          </Button>
        ) : (
          <Button
            variant="destructive"
            size="sm"
            className="rounded-lg"
            onClick={() => setOpen(true)}
          >
            {t("submit")}
          </Button>
        )}
      </div>
      {open && (
        <ConfirmDialog
          destructive
          title={t("confirmTitle")}
          body={t("confirmBody")}
          cancelLabel={common("cancel")}
          submitLabel={t("delete")}
          busyLabel={common("saving")}
          failedLabel={common("failed")}
          submitDisabled={typed.trim() !== name}
          onConfirm={async () => {
            await requestDeletion();
            setOpen(false);
            setTyped("");
          }}
          onClose={() => setOpen(false)}
        >
          <FormField
            label={t("typeName", { name })}
            value={typed}
            autoComplete="off"
            onChange={(e) => setTyped(e.target.value)}
          />
        </ConfirmDialog>
      )}
    </SectionCard>
  );
}
