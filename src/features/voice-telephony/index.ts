// Public entry of the Voice & telephony module (MOD-03). Pages import from "@/features/voice-telephony".
export { Softphone } from "./components/softphone";
export { useSoftphone } from "./lib/store";
export { useStartCall, type CallTarget } from "./hooks/use-start-call";
export { ListPageSkeleton, QueueDetailSkeleton } from "./components/list-skeleton";
export { NumbersPage } from "./components/numbers/numbers-page";
export { QueueDetail } from "./components/queues/queue-detail";
export { QueuePageHeader } from "./components/queues/queue-page-header";
export { QueuesPage } from "./components/queues/queues-page";
export { getNumbers } from "./services/get-numbers";
export { getQueue, getQueues } from "./services/get-queues";
export type * from "./lib/types";
