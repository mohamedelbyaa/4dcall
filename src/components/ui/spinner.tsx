import { cn } from "@/lib/utils"
import type { IconProps } from "iconsax-reactjs"
import { Refresh2 } from "@/components/icons";

function Spinner({ className, ...props }: IconProps) {
  return (
    <Refresh2
      role="status"
      aria-hidden={false}
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
