import { FlowEditorSkeleton, FlowPageHeader } from "@/features/voice-telephony";

export default function CallFlowLoading() {
  return (
    <>
      <FlowPageHeader />
      <main className="px-6 py-2">
        <FlowEditorSkeleton />
      </main>
    </>
  );
}
