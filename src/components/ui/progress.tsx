"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// shadcn/ui Progress. 4DCall: track = line-strong, fill = brand gradient ("prim").
function Progress({
  className,
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-line-strong",
        className
      )}
      value={value}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full w-full flex-1 bg-brand transition-all ltr:origin-left rtl:origin-right"
        style={{ transform: `scaleX(${(value ?? 0) / 100})` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
