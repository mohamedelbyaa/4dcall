import { ShieldTick } from "@/components/icons";
import { EmptyState } from "./empty-state";

/** The server said this user can't open the page. */
export function NoAccess({ title, body }: { title: string; body: string }) {
  return (
    <EmptyState
      icon={ShieldTick}
      title={title}
      description={body}
      className="rounded-[32px] bg-surface py-24"
    />
  );
}
