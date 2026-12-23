import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { cn } from "@/lib/utils";
import type { AvatarTone, TeamAvatar as Member } from "../../lib/types";

const toneClass: Record<AvatarTone, string> = {
  blue: "bg-[#1556ff]",
  sky: "bg-sky-500",
  violet: "bg-violet-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
};

/** Small coloured initials circle for a team member. */
export function TeamAvatar({ member, size }: { member: Member; size: "xs" | "sm" | "md" }) {
  return (
    <InitialsAvatar
      initials={member.initials}
      className={cn(
        "font-medium text-white ring-1 ring-line",
        size === "md"
          ? "size-7 text-[11px]"
          : size === "xs"
            ? "size-6 text-[11px]"
            : "size-[22px] text-[9px]",
        toneClass[member.tone],
      )}
    />
  );
}

export function TeamAvatarStack({ members, size }: { members: Member[]; size: "sm" | "md" }) {
  return (
    <span className="flex shrink-0 -space-x-2 rtl:space-x-reverse">
      {members.map((m, i) => (
        <TeamAvatar key={i} member={m} size={size} />
      ))}
    </span>
  );
}
