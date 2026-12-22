"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import { useConnectChannel, type ConnectState } from "../../hooks/use-connect-channel";
import { connectSchema, maskToken } from "../../lib/connect-form";
import type { ConnectInput, HubChannel } from "../../lib/types";
import { ChannelTile } from "../channel-icon";
import { ConnectNotice } from "./connect-notice";

const TOKEN_HELP = "https://developers.facebook.com/docs/facebook-login/guides/access-tokens";

const badge = {
  form: "neutral",
  connecting: "secondary",
  connected: "positive",
  failed: "negative",
} as const satisfies Record<ConnectState["phase"], string>;

const action = "h-10 rounded-lg px-5 text-body-sm";

export function ConnectForm({
  channel,
  onCancel,
  onBack,
}: {
  channel: HubChannel;
  onCancel: () => void;
  onBack: () => void;
}) {
  const t = useTranslations("Channels.connect");
  const names = useTranslations("Channels.names");
  const about = useTranslations("Channels.about");
  const actions = useTranslations("Channels.actions");
  const locale = useLocale();
  const { state, connect } = useConnectChannel(channel.kind);
  const { control, register, handleSubmit, formState } = useForm<ConnectInput>({
    resolver: zodResolver(connectSchema),
    defaultValues: {
      name: channel.saved?.name ?? "",
      pageId: channel.saved?.pageId ?? "",
      token: "",
    },
  });
  const values = useWatch({ control });

  const { phase } = state;
  const locked = phase === "connecting" || phase === "connected";
  const complete = Boolean(values.name?.trim() && values.pageId?.trim() && values.token?.trim());
  const failure = phase === "failed" ? state.result : null;
  const name = names(channel.kind);
  const fieldError = (key: keyof ConnectInput) => {
    const code = formState.errors[key]?.message;
    return code === "pageIdDigits" || code === "required" ? t(`errors.${code}`) : undefined;
  };
  const tokenError =
    fieldError("token") ??
    (failure?.reason === "tokenRejected"
      ? failure.expiredOn
        ? t("errors.tokenExpired", { date: formatDate(failure.expiredOn, locale, "Asia/Riyadh") })
        : t("errors.tokenWrong")
      : undefined);

  return (
    <form noValidate onSubmit={handleSubmit(connect)} className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <ChannelTile kind={channel.kind} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription className="text-micro">{about(channel.kind)}</DialogDescription>
        </div>
        <span role="status">
          <Badge variant={badge[phase]}>{t(`status.${phase}`)}</Badge>
        </span>
      </div>

      {phase === "connected" && (
        <ConnectNotice
          tone="positive"
          title={t("connectedTitle", { page: state.result.pageName })}
          body={t("connectedBody", { team: state.result.team })}
        />
      )}
      {failure && (
        <ConnectNotice
          tone="negative"
          title={t("failedTitle")}
          body={t(failure.reason === "network" ? "failedNetwork" : "failedToken")}
        />
      )}

      <FormField
        label={t("name")}
        placeholder={t("namePlaceholder", { channel: name })}
        hint={phase === "connected" ? t("nameHint") : undefined}
        error={fieldError("name")}
        disabled={locked}
        {...register("name")}
      />
      <FormField
        label={t("pageId")}
        placeholder={t("pageIdPlaceholder")}
        error={fieldError("pageId")}
        disabled={locked}
        inputMode="numeric"
        ltr
        {...register("pageId")}
      />
      {locked ? (
        <FormField
          key="masked"
          label={t("token")}
          hint={phase === "connected" ? t("tokenHint") : undefined}
          value={maskToken(values.token ?? "")}
          disabled
          readOnly
          ltr
        />
      ) : (
        <FormField
          key="token"
          label={t("token")}
          placeholder={t("tokenPlaceholder")}
          error={tokenError}
          type="password"
          autoComplete="off"
          ltr
          {...register("token")}
        />
      )}

      {(phase === "connected" || phase === "failed") && (
        <a
          href={TOKEN_HELP}
          target="_blank"
          rel="noreferrer"
          className="w-fit rounded-sm text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {t("tokenHelp")}
        </a>
      )}

      <div className="flex justify-end gap-2.5">
        {phase === "connected" ? (
          <>
            <Button type="button" variant="outline" className={action} onClick={onBack}>
              {t("back")}
            </Button>
            <Button asChild className={action}>
              <Link href="/chat">{t("openChat")}</Link>
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="ghost" className={action} onClick={onCancel}>
              {actions("cancel")}
            </Button>
            <Button type="submit" className={action} disabled={!complete || locked}>
              {phase === "connecting"
                ? t("status.connecting")
                : phase === "failed"
                  ? t("retry")
                  : actions("connect")}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
