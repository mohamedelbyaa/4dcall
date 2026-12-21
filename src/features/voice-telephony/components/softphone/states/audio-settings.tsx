"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Headphone } from "@/components/icons";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { audioDevices } from "../../../data/mock-data";
import { useDispatch } from "../../../lib/store";
import type { AudioDevice } from "../../../lib/types";
import { ActionButton, ActionRow } from "../action-button";
import { CardShell, CardTitleRow } from "../card-shell";

const LEVEL_BARS = 20;

/** Figma "State=Audio settings" (665:3212). Devices are mock until the browser audio APIs are wired. */
export function AudioSettingsCard() {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const [mic, setMic] = useState(audioDevices.microphones[0].id);
  const [speaker, setSpeaker] = useState(audioDevices.speakers[0].id);
  const [ring, setRing] = useState(audioDevices.ringtone[0].id);
  const level = useMockLevel();

  return (
    <CardShell label={t("audio.title")} className="animate-in fade-in slide-in-from-bottom-2">
      <CardTitleRow
        title={t("audio.title")}
        icon={<Headphone className="size-4 text-text-strong" />}
        closeLabel={t("close")}
        onClose={() => dispatch({ type: "closeAudio" })}
      />
      <DeviceSelect
        id="sp-mic"
        label={t("audio.microphone")}
        value={mic}
        onChange={setMic}
        options={audioDevices.microphones}
      />
      <div className="flex w-full flex-col gap-2">
        <div
          className="flex gap-[3px]"
          role="meter"
          aria-label={t("audio.level")}
          aria-valuemin={0}
          aria-valuemax={LEVEL_BARS}
          aria-valuenow={level}
        >
          {Array.from({ length: LEVEL_BARS }, (_, i) => (
            <span
              key={i}
              className={cn("h-1.5 w-3 rounded-[2px]", i < level ? "bg-call-accept" : "bg-page")}
            />
          ))}
        </div>
        <p className="text-mini text-text-muted">{t("audio.level")}</p>
      </div>
      <DeviceSelect
        id="sp-speaker"
        label={t("audio.speaker")}
        value={speaker}
        onChange={setSpeaker}
        options={audioDevices.speakers}
      />
      <DeviceSelect
        id="sp-ring"
        label={t("audio.ringtone")}
        value={ring}
        onChange={setRing}
        options={audioDevices.ringtone}
      />
      <ActionRow>
        <ActionButton tone="quiet">{t("audio.test")}</ActionButton>
        <ActionButton tone="accept" onClick={() => dispatch({ type: "closeAudio" })}>
          {t("audio.done")}
        </ActionButton>
      </ActionRow>
    </CardShell>
  );
}

function DeviceSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: AudioDevice[];
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      <Label htmlFor={id} className="text-mini font-normal text-text-muted">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id={id}
          className="h-10 w-full rounded-[10px] border-line bg-page text-body-xxs text-text-strong shadow-none dark:bg-page"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.id} value={o.id}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Fake input level so the meter moves. Real one comes from getUserMedia + an AnalyserNode. */
function useMockLevel() {
  const [level, setLevel] = useState(11);
  useEffect(() => {
    const id = window.setInterval(() => setLevel(6 + Math.round(Math.random() * 8)), 180);
    return () => window.clearInterval(id);
  }, []);
  return level;
}
