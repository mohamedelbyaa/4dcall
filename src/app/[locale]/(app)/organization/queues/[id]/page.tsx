import { setRequestLocale } from "next-intl/server";
import { getQueue, QueueDetail, QueuePageHeader } from "@/features/voice-telephony";

// One queue: members, rules and overflow.
export default async function QueueRoute({
  params,
}: PageProps<"/[locale]/organization/queues/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const data = await getQueue(id);

  return (
    <>
      <QueuePageHeader data={data} />
      <main className="px-6 pt-10 pb-24">
        <QueueDetail data={data} />
      </main>
    </>
  );
}
