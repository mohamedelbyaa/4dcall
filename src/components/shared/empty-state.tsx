import type { ReactNode } from "react";
import type { AppIcon } from "@/components/icons";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

/** Full empty state for a panel or page: icon, title, one line of help, optional action. */
export function EmptyState({
  icon: IconComponent,
  title,
  description,
  action,
  className,
}: {
  icon: AppIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Empty className={cn("gap-3 p-8 md:p-8", className)}>
      <EmptyHeader>
        <EmptyMedia className="mb-0 text-text-muted">
          <IconComponent className="size-6" />
        </EmptyMedia>
        <EmptyTitle className="text-sm tracking-normal text-text-strong">{title}</EmptyTitle>
        <EmptyDescription className="text-xs text-text-muted">{description}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}

/** One quiet line for an empty list inside a card. */
export function EmptyLine({ children }: { children: ReactNode }) {
  return <p className="w-full py-4 text-center text-mini text-text-muted">{children}</p>;
}
