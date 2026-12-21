import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Full-width footer buttons of the softphone card (Cancel / Call / Done …). Built on shadcn Button. */
const actionButton = cva("h-10 flex-1 rounded-[10px] text-[13px] font-medium", {
  variants: {
    tone: {
      /** Brand gradient ("prim"): Call, Resume call, Try again. */
      brand: "",
      /** Green: Call again, Call back, Complete transfer, Done. */
      accept: "bg-call-accept text-call-accept-fg hover:bg-call-accept/90",
      /** Red: Leave and end call. */
      end: "bg-call-end text-white hover:bg-call-end/90",
      /** Quiet: Cancel, Play, Send WhatsApp. */
      quiet: "border border-line bg-page text-text-strong shadow-none hover:bg-surface-muted",
    },
  },
  defaultVariants: { tone: "quiet" },
});

export function ActionButton({
  tone,
  className,
  ...props
}: ComponentProps<typeof Button> & VariantProps<typeof actionButton>) {
  return (
    <Button
      variant={tone === "brand" ? "default" : "ghost"}
      className={cn(actionButton({ tone }), className)}
      {...props}
    />
  );
}

export function ActionRow({ children }: { children: React.ReactNode }) {
  return <div className="flex w-full gap-2">{children}</div>;
}
