import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      // bg-accent is the page colour in light mode, so blocks on the page would not show.
      className={cn("animate-pulse rounded-md bg-line", className)}
      {...props}
    />
  )
}

export { Skeleton }
