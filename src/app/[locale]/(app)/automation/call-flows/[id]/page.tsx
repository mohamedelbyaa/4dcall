import { setRequestLocale } from "next-intl/server";
import { FlowEditor, FlowPageHeader, getFlows } from "@/features/voice-telephony";

// One call flow in the editor.
export default async function CallFlowRoute({
  params,
}: PageProps<"/[locale]/automation/call-flows/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const data = await getFlows();

  return (
    <>
      <FlowPageHeader id={id} data={data} />
      <main className="px-6 py-2">
        <FlowEditor id={id} data={data} />
      </main>
    </>
  );
}
