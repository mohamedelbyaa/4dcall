"use client";

import { useTranslations } from "next-intl";
import { VOICEMAIL, type Destination, type QueueName } from "../../lib/queues";

/** Voicemail, or the name of the queue a call moves to. */
export function useDestinationName(queues: QueueName[]) {
  const t = useTranslations("Queues");
  return (d: Destination) =>
    d === VOICEMAIL ? t("voicemail") : (queues.find((q) => q.id === d)?.name ?? "—");
}

/** Voicemail and every queue except the ones being changed, for a menu. */
export function useDestinationOptions(queues: QueueName[], exceptIds: string[] = []) {
  const name = useDestinationName(queues);
  return [VOICEMAIL, ...queues.filter((q) => !exceptIds.includes(q.id)).map((q) => q.id)].map(
    (value) => ({ value, label: name(value) }),
  );
}
