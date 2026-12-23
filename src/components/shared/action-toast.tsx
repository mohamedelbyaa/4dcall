import type { ComponentProps, ReactNode } from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

/** Dark toast body for `toast.custom`: title, one line under it, and actions at the end. */
export function ActionToast({
  title,
  body,
  stacked,
  children,
}: {
  title: ReactNode;
  body?: ReactNode;
  /** Actions (or a progress bar) under the text instead of beside it. */
  stacked?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex w-[356px] gap-3 rounded-xl bg-slate-950 py-3 ps-5 text-white shadow-[0_8px_32px_rgba(15,23,41,0.25)]",
        stacked ? "flex-col pe-5" : "items-center pe-3",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-semibold">{title}</p>
        {body && <p className="text-micro text-slate-300">{body}</p>}
      </div>
      {children}
    </div>
  );
}

/** Button of a dark toast. `asChild` puts its look on a link. */
export function ToastButton({
  asChild,
  className,
  ...props
}: ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      type={asChild ? undefined : "button"}
      className={cn(
        "shrink-0 rounded-lg border border-white/25 px-3 py-1.5 text-sm font-medium outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60",
        className,
      )}
      {...props}
    />
  );
}
