"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogError } from "@/components/shared/dialog-parts";
import { FormField, TextareaField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { formatPhone } from "@/lib/phone";
import {
  requestCategories,
  requestPriorities,
  type RequestCategory,
  type RequestPriority,
} from "../../lib/help";
import { createRequest } from "../../services/support";
import { FilePicker } from "./file-picker";

const NONE = "none";

/** A request to the 4DCall team itself (Figma H3). */
export function ContactSupport({
  by,
  email,
  numbers,
}: {
  by: string;
  email: string;
  numbers: string[];
}) {
  const t = useTranslations("Help");
  const common = useTranslations("Common");
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<RequestCategory | "">("");
  const [priority, setPriority] = useState<RequestPriority>("normal");
  const [affected, setAffected] = useState(NONE);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const required = (value: string) => (checked && !value.trim() ? t("form.required") : undefined);

  const submit = async () => {
    setChecked(true);
    if (!subject.trim() || !category || !text.trim()) return;
    setState("busy");
    try {
      const request = await createRequest(
        {
          subject: subject.trim(),
          category,
          priority,
          affected: affected === NONE ? undefined : affected,
          text: text.trim(),
          files: files.map((f) => f.name),
        },
        by,
      );
      toast.custom(() => (
        <ActionToast title={t("form.sent", { id: request.id })} body={t("form.sentBody")} />
      ));
      router.push("/help/requests");
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("contactTitle")}
        subtitle={t("contactSubtitle")}
        actions={
          <Button asChild variant="outline" className="h-10 rounded-xl px-4">
            <Link href="/help/requests">{t("myRequests")}</Link>
          </Button>
        }
      />
      <SectionCard
        title={t("form.title")}
        subtitle={t("form.subtitle")}
        className="mx-auto w-full max-w-[970px]"
      >
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <FormField
            label={t("form.subject")}
            required
            maxLength={120}
            value={subject}
            error={required(subject)}
            onChange={(e) => setSubject(e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField
              label={t("form.category")}
              placeholder={t("form.pick")}
              value={category}
              error={required(category)}
              options={requestCategories.map((value) => ({
                value,
                label: t(`categories.${value}`),
              }))}
              onChange={setCategory}
            />
            <SelectField
              label={t("form.priority")}
              value={priority}
              options={requestPriorities.map((value) => ({
                value,
                label: t(`form.priorities.${value}`),
              }))}
              onChange={setPriority}
            />
            <SelectField
              label={t("form.affected")}
              value={affected}
              options={[
                { value: NONE, label: t("form.noNumber") },
                ...numbers.map((value) => ({
                  value,
                  label: `\u2066${formatPhone(value)}\u2069`,
                })),
              ]}
              onChange={setAffected}
            />
          </div>
          <TextareaField
            label={t("form.text")}
            placeholder={t("form.textPlaceholder")}
            required
            maxLength={4000}
            value={text}
            error={required(text)}
            className="min-h-32"
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex flex-col gap-1.5">
            <p className="text-body-xxs font-medium">{t("files.title")}</p>
            <FilePicker files={files} onChange={setFiles} />
          </div>
          {state === "failed" && <DialogError>{t("form.failed")}</DialogError>}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
            <p className="me-auto text-micro text-text-muted">
              {t.rich("form.repliesTo", { email, bdi: (chunks) => <bdi>{chunks}</bdi> })}
            </p>
            <Button asChild variant="outline" className="h-10 rounded-xl px-4">
              <Link href="/help">{common("cancel")}</Link>
            </Button>
            <Button type="submit" className="h-10 rounded-xl px-4" disabled={state === "busy"}>
              {t(state === "busy" ? "form.sending" : "form.submit")}
            </Button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
