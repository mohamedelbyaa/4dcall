import { useId, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface FieldText {
  label: string;
  hint?: string;
  error?: ReactNode;
}

/** Label, input, and one line under it (Figma "Field / …"). An error replaces the hint. */
export function FormField({
  label,
  hint,
  error,
  ltr,
  className,
  ...props
}: ComponentProps<"input"> &
  FieldText & {
    /** Ids and tokens read left to right in Arabic too; the placeholder still follows the page. */
    ltr?: boolean;
  }) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={(error ?? hint) ? `${id}-line` : undefined}
        className={cn(
          "rounded-lg bg-page dark:bg-page",
          ltr && "not-placeholder-shown:[direction:ltr] rtl:not-placeholder-shown:text-end",
          className,
        )}
        {...props}
      />
    </Field>
  );
}

/** The same with room for several lines. */
export function TextareaField({
  label,
  hint,
  error,
  className,
  ...props
}: ComponentProps<"textarea"> & FieldText) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={(error ?? hint) ? `${id}-line` : undefined}
        className={cn("max-h-60 min-h-24 rounded-lg bg-page dark:bg-page", className)}
        {...props}
      />
    </Field>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: FieldText & { id: string; children: ReactNode }) {
  const line = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-body-xxs leading-[1.6]">
        {label}
      </Label>
      {children}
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
