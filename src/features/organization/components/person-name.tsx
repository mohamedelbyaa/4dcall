import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { initialsOf } from "@/lib/initials";

/** Avatar, name, and one line under it. */
export function PersonName({ name, note }: { name: string; note?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <InitialsAvatar initials={initialsOf(name)} size="sm" className="text-accent-text" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <bdi className="truncate text-mini font-medium text-text-strong">{name}</bdi>
        {note && <bdi className="truncate text-micro text-text-muted">{note}</bdi>}
      </span>
    </span>
  );
}
