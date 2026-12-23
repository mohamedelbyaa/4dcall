"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { EmptyLine } from "@/components/shared/empty-state";
import { SelectField } from "@/components/shared/select-field";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useDirection } from "@/components/ui/direction";
import { RadioGroup } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { cities, type AvailableNumber, type CallFlow } from "../../lib/numbers";
import { buyNumber, getAvailableNumbers } from "../../services/numbers";
import { OptionRow } from "./option-row";
import { useTypeLabel } from "./use-number-labels";

const kinds = ["unified", ...cities] as const;
type Kind = (typeof kinds)[number];
const NO_FLOW = "none";

/** Add a number (Figma 2050:44417, 2052:45103): how, which one, then the price before confirming. */
export function AddNumberDialog({ flows, onClose }: { flows: CallFlow[]; onClose: () => void }) {
  const t = useTranslations("Numbers");
  const common = useTranslations("Common");
  const typeLabel = useTypeLabel();
  const dir = useDirection();
  const [step, setStep] = useState<"how" | "pick" | "review">("how");
  const [offers, setOffers] = useState<AvailableNumber[] | "loading" | "failed">("loading");
  const [kind, setKind] = useState<Kind>("unified");
  const [phone, setPhone] = useState("");
  const [flowId, setFlowId] = useState(NO_FLOW);
  const [state, setState] = useState<"idle" | "busy" | "failed" | "taken">("idle");
  const busy = state === "busy";

  const loadOffers = async () => {
    setStep("pick");
    setOffers("loading");
    setPhone("");
    try {
      setOffers(await getAvailableNumbers());
    } catch {
      setOffers("failed");
    }
  };

  const list = Array.isArray(offers) ? offers : [];
  const shown = list.filter((n) => (kind === "unified" ? n.type === kind : n.city === kind));
  const picked = list.find((n) => n.phone === phone);

  const buy = async () => {
    setState("busy");
    try {
      const result = await buyNumber(phone, flowId === NO_FLOW ? null : flowId);
      if (!result.ok) {
        setState("taken");
        return void loadOffers();
      }
      onClose();
      toast.custom(() => (
        <ActionToast
          title={t.rich("add.done", {
            phone: formatPhone(phone),
            bdi: (chunks) => <bdi>{chunks}</bdi>,
          })}
          body={flowId === NO_FLOW ? t("add.doneNoFlow") : undefined}
        />
      ));
    } catch {
      setState("failed");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="max-w-[560px]" closeLabel={common("close")}>
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{t(`add.${step}Title`)}</DialogTitle>
          <DialogDescription>{t(`add.${step}Body`)}</DialogDescription>
        </div>

        {step === "how" && (
          <>
            <RadioGroup dir={dir} value="buy" aria-label={t("add.howTitle")}>
              <OptionRow value="buy" title={t("add.buy")} body={t("add.buyBody")} />
              <OptionRow
                disabled
                value="port"
                title={t("add.port")}
                body={t("add.portBody")}
                end={<Badge variant="neutral">{common("soon")}</Badge>}
              />
            </RadioGroup>
            <DialogActions>
              <DialogButton variant="outline" onClick={onClose}>
                {common("cancel")}
              </DialogButton>
              <DialogButton onClick={loadOffers}>{common("continue")}</DialogButton>
            </DialogActions>
          </>
        )}

        {step === "pick" && (
          <>
            <SelectField
              label={t("columns.type")}
              value={kind}
              options={kinds.map((k) => ({
                value: k,
                label: typeLabel(
                  k === "unified" ? { type: k, city: null } : { type: "local", city: k },
                ),
              }))}
              onChange={(k) => {
                setKind(k);
                setPhone("");
              }}
            />
            {state === "taken" && <DialogError>{t("add.taken")}</DialogError>}
            {offers === "loading" ? (
              <div className="flex flex-col gap-3" aria-busy="true">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-[47px] rounded-xl" />
                ))}
              </div>
            ) : offers === "failed" ? (
              <DialogError>{t("add.offersFailed")}</DialogError>
            ) : shown.length === 0 ? (
              <EmptyLine>{t("add.noOffers")}</EmptyLine>
            ) : (
              <RadioGroup
                dir={dir}
                value={phone}
                onValueChange={(v) => {
                  setPhone(v);
                  setState("idle");
                }}
                aria-label={t("add.pickTitle")}
              >
                {shown.map((n) => (
                  <OptionRow
                    key={n.phone}
                    value={n.phone}
                    title={<bdi>{formatPhone(n.phone)}</bdi>}
                    end={t("add.price", { price: formatNumber(n.price) })}
                  />
                ))}
              </RadioGroup>
            )}
            <DialogActions>
              <DialogButton variant="outline" onClick={() => setStep("how")}>
                {common("back")}
              </DialogButton>
              {offers === "failed" ? (
                <DialogButton onClick={loadOffers}>{common("retry")}</DialogButton>
              ) : (
                <DialogButton disabled={!picked} onClick={() => setStep("review")}>
                  {common("continue")}
                </DialogButton>
              )}
            </DialogActions>
          </>
        )}

        {step === "review" && picked && (
          <>
            <dl className="flex flex-col gap-3 rounded-2xl bg-page p-4 text-body-sm">
              {[
                [t("columns.number"), <bdi key="n">{formatPhone(picked.phone)}</bdi>],
                [t("columns.type"), typeLabel(picked)],
                [t("add.cost"), t("add.price", { price: formatNumber(picked.price) })],
              ].map(([label, value], i) => (
                <div key={i} className="flex justify-between gap-4">
                  <dt className="text-text-muted">{label}</dt>
                  <dd className="font-medium text-text-strong">{value}</dd>
                </div>
              ))}
            </dl>
            <SelectField
              label={t("add.flow")}
              value={flowId}
              options={[
                { value: NO_FLOW, label: t("add.flowLater") },
                ...flows.map((f) => ({ value: f.id, label: f.name })),
              ]}
              onChange={setFlowId}
            />
            {state === "failed" && <DialogError>{common("failed")}</DialogError>}
            <DialogActions>
              <DialogButton variant="outline" disabled={busy} onClick={() => setStep("pick")}>
                {common("back")}
              </DialogButton>
              <DialogButton disabled={busy} onClick={buy}>
                {busy ? t("add.submitting") : t("add.submit")}
              </DialogButton>
            </DialogActions>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
