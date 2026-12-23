import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

/** Result of the connection, above the fields (Figma "Alert"). */
export function ConnectNotice({
  tone,
  title,
  body,
}: {
  tone: "positive" | "negative";
  title: string;
  body: string;
}) {
  const bad = tone === "negative";
  return (
    <Alert
      role={bad ? "alert" : "status"}
      className={cn(
        "px-3 py-2",
        bad ? "border-negative-line bg-negative-bg" : "border-positive-line bg-positive-bg",
      )}
    >
      <AlertTitle
        className={cn(
          "line-clamp-none text-base tracking-normal",
          bad ? "text-negative" : "text-text-strong",
        )}
      >
        {title}
      </AlertTitle>
      <AlertDescription className={cn("text-body-sm", bad ? "text-negative" : "text-text-muted")}>
        {body}
      </AlertDescription>
    </Alert>
  );
}
