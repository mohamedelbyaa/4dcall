import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CloseButton } from "./round-icon-button";

/** Softphone card (Figma "Softphone v2": 420 wide, radius 20, padding 16/16/14, gap 14). */
export function CardShell({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  /** Accessible name of the card region. */
  label: string;
}) {
  return (
    <Card
      role="region"
      aria-label={label}
      className={cn(
        "w-[420px] max-w-[calc(100vw-2rem)] gap-3.5 rounded-[20px] border-line bg-surface px-4 pt-4 pb-3.5 shadow-[0_12px_16px_rgb(15_23_41/0.18)]",
        className,
      )}
    >
      {children}
    </Card>
  );
}

/** Title row with a close button (New call, Audio settings). */
export function CardTitleRow({
  title,
  icon,
  onClose,
  closeLabel,
  end,
}: {
  title: string;
  icon?: React.ReactNode;
  onClose?: () => void;
  closeLabel: string;
  end?: React.ReactNode;
}) {
  return (
    <div className="flex w-full items-center gap-2">
      {icon}
      <h2 className="flex-1 font-sans text-body-xxs leading-[1.6] font-medium text-text-strong">
        {title}
      </h2>
      {end}
      {onClose && <CloseButton aria-label={closeLabel} onClick={onClose} />}
    </div>
  );
}

/** Small uppercase status line at the top of a card ("● CALLING…"). */
export function Eyebrow({
  dotClass,
  children,
  end,
}: {
  dotClass: string;
  children: React.ReactNode;
  end?: React.ReactNode;
}) {
  return (
    <div className="flex w-full items-center gap-2">
      <span className={cn("size-1.5 rounded-full", dotClass)} />
      <p className="flex-1 text-micro font-medium tracking-wide text-text-muted uppercase">
        {children}
      </p>
      {end}
    </div>
  );
}

/** Thin progress bar (ring time, ACW time left, reconnect). */
export function ProgressLine({ value, barClass }: { value: number; barClass: string }) {
  const pct = Math.min(100, Math.max(0, value * 100));
  return (
    <div className="h-[3px] w-full overflow-hidden rounded-[2px] bg-page" aria-hidden="true">
      <div
        className={cn(
          "h-full rounded-[2px] transition-[width] duration-1000 ease-linear",
          barClass,
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Bottom line: muted text on the start side, an optional link on the end side. */
export function FooterLine({
  children,
  link,
}: {
  children: React.ReactNode;
  link?: React.ReactNode;
}) {
  return (
    <div className="flex w-full items-center gap-2 text-micro">
      <p className="min-w-0 flex-1 truncate text-text-muted">{children}</p>
      {link}
    </div>
  );
}

/** Name + up to two lines of detail, next to the avatar. */
export function PartyText({ name, lines }: { name: React.ReactNode; lines: React.ReactNode[] }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
      <p className="truncate font-heading text-h9 font-semibold text-text-strong">{name}</p>
      {lines.map((line, i) => (
        <div
          key={i}
          className={cn("truncate text-text-muted", i === 0 ? "text-mini" : "text-micro")}
        >
          {line}
        </div>
      ))}
    </div>
  );
}
