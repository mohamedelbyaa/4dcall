import type { ReactNode } from "react";
import { Add } from "@/components/icons";

/** A titled block of the customer sidebar, with an optional round "+" button. */
export function SidebarSection({
  title,
  addLabel,
  onAdd,
  empty,
  children,
}: {
  title: string;
  addLabel?: string;
  onAdd?: () => void;
  /** Shown instead of the content when the section has nothing in it. */
  empty?: string | false;
  children: ReactNode;
}) {
  return (
    <section className="mt-5 border-t border-line pt-4">
      <div className="flex min-h-[34px] items-center justify-between">
        <h3 className="font-sans text-sm font-medium">{title}</h3>
        {addLabel && (
          <button
            type="button"
            aria-label={addLabel}
            onClick={onAdd}
            className="flex size-[34px] items-center justify-center rounded-full border border-line text-text-strong hover:bg-surface-muted"
          >
            <Add className="size-4" />
          </button>
        )}
      </div>
      {empty ? <p className="pt-2 text-xs text-text-muted">{empty}</p> : children}
    </section>
  );
}
