import { Warning2 } from "@/components/icons";
import { Button } from "@/components/ui/button";

/** Page failed to load: say what failed and offer a retry (12_states_guide). */
export function LoadError({
  title,
  body,
  retryLabel,
  onRetry,
}: {
  title: string;
  body: string;
  retryLabel: string;
  onRetry: () => void;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div role="alert" className="flex max-w-sm flex-col items-center gap-3 text-center">
        <span className="rounded-full bg-negative-bg p-3 text-negative">
          <Warning2 className="size-6" />
        </span>
        <h1 className="text-h8 font-semibold">{title}</h1>
        <p className="text-sm text-text-muted">{body}</p>
        <Button onClick={onRetry} className="mt-2 rounded-lg">
          {retryLabel}
        </Button>
      </div>
    </main>
  );
}
