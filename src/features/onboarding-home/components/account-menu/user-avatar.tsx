import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initialsOf } from "@/lib/initials";
import { cn } from "@/lib/utils";

/** The signed-in person: their photo, or the initials. */
export function UserAvatar({
  name,
  photo,
  className,
}: {
  name: string;
  photo: string | null;
  className?: string;
}) {
  return (
    <Avatar className={cn("rounded-full", className)}>
      {photo && <AvatarImage src={photo} alt="" className="object-cover" />}
      <AvatarFallback className="rounded-[inherit] bg-surface-muted text-[length:inherit] font-semibold text-accent-text">
        {initialsOf(name)}
      </AvatarFallback>
    </Avatar>
  );
}
