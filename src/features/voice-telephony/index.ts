// Public entry of the Voice & telephony module (MOD-03). Pages import from "@/features/voice-telephony".
export { Softphone } from "./components/softphone";
export { useSoftphone } from "./lib/store";
export { useStartCall, type CallTarget } from "./hooks/use-start-call";
export type * from "./lib/types";
