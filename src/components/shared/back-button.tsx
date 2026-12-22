import { ArrowLeft } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/** Round arrow at the start of a header (Figma 2563:159074), back to the page at `href`. */
export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="rounded-full border border-line text-text-strong"
    >
      <Link href={href} aria-label={label}>
        <ArrowLeft className="size-[18px] rtl:rotate-180" />
      </Link>
    </Button>
  );
}
