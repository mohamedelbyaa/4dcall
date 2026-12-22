import { useId, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Label, input, and one line under it (Figma "Field / …"). An error replaces the hint. */
export function FormField({
  label,
  hint,
  error,
  ltr,
  className,
  ...props
}: ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: ReactNode;
  /** Ids and tokens read left to right in Arabic too; the placeholder still follows the page. */
  ltr?: boolean;
}) {
  const id = useId();
  const line = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-body-xxs leading-[1.6]">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={line ? `${id}-line` : undefined}
        className={cn(
          "rounded-lg bg-page dark:bg-page",
          ltr && "not-placeholder-shown:[direction:ltr] rtl:not-placeholder-shown:text-end",
          className,
        )}
        {...props}
      />
      {line && (
        <p
          id={`${id}-line`}
          className={cn("text-micro", error ? "text-negative" : "text-text-muted")}
        >
          {line}
        </p>
      )}
    </div>
  );
}
