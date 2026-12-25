"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import { Popover, PopoverAnchor, PopoverArrow, PopoverContent } from "@/components/ui/popover";
import type { Role } from "@/features/organization";
import { usePathname, useRouter } from "@/i18n/navigation";
import { endTour, startTour, useTourStore } from "../../lib/tour-store";
import { dueTour, stepPage, tours, type TourId, type TourStep } from "../../lib/tours";

/** Runs the open tour on every page, and opens a due one after signing in. */
export function TourHost({ role }: { role: Role }) {
  const pathname = usePathname();
  const router = useRouter();
  const { active, offered, seen } = useTourStore();

  useEffect(() => {
    if (!offered || active) return;
    const due = dueTour(role, seen, pathname);
    if (due) startTour(due);
  }, [offered, active, seen, role, pathname]);

  if (!active) return null;
  const steps: TourStep[] = tours[active.id];
  const next = active.step + 1;
  return (
    <CoachMark
      key={`${active.id}-${active.step}`}
      id={active.id}
      step={steps[active.step]}
      number={next}
      total={steps.length}
      pathname={pathname}
      onNext={() => {
        if (next === steps.length) return endTour();
        useTourStore.setState({ active: { id: active.id, step: next } });
        if (steps[next].href !== pathname) router.push(stepPage(active.id, next, role));
      }}
    />
  );
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const GAP = 6;
const HEADER = 64;
const CARD = 320;
const SLIVER = 28;
/** How long a page may take to show the part. After that the card explains it without one. */
const PATIENCE = 4000;

/**
 * Follows the part on screen. undefined = still looking, null = it is not on this page
 * (nothing to do for this role, or hidden on a small screen).
 */
function useTarget(target: string, here: boolean): Box | null | undefined {
  const [box, setBox] = useState<Box | null>();
  useEffect(() => {
    const started = performance.now();
    let found = false;
    let last = "";
    let frame = 0;
    const look = () => {
      frame = requestAnimationFrame(look);
      const el = here ? document.querySelector<HTMLElement>(`[data-tour="${target}"]`) : null;
      const r = el?.getBoundingClientRect();
      const inView = r ? Math.min(r.right, window.innerWidth) - Math.max(r.x, 0) : 0;
      // Mostly past the side of a small screen, or squeezed to a sliver, counts as hidden.
      if (!el || !r?.height || inView < SLIVER || (found && inView < r.width / 2)) {
        if (last !== "none" && (found || performance.now() - started > PATIENCE)) {
          last = "none";
          setBox(null);
        }
        return;
      }
      if (!found) {
        found = true;
        // In the middle, clear of the page header. A longer part starts under it.
        el.style.scrollMarginTop = `${HEADER + GAP * 2}px`;
        const fits = r.height < window.innerHeight - HEADER * 2;
        el.scrollIntoView({ block: fits ? "center" : "start" });
        return;
      }
      // Only what is inside the window can be lit.
      const x = Math.max(r.x - GAP, 0);
      const y = Math.max(r.y - GAP, 0);
      const width = Math.min(r.right + GAP, window.innerWidth) - x;
      const height = Math.min(r.bottom + GAP, window.innerHeight) - y;
      const now = [x, y, width, height].map(Math.round).join();
      if (now === last) return;
      last = now;
      setBox({ x, y, width, height });
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [target, here]);
  return box;
}

/** Where the card hangs: beside a tall part, under a flat one, at the far edge on a phone. */
function placeCard(box: Box | null, rtl: boolean) {
  const { innerWidth: w, innerHeight: h } = window;
  if (!box) return { anchor: { x: w / 2, y: h / 3, width: 0, height: 0 }, side: "bottom" as const };
  if (w < 768) {
    const low = box.y + box.height / 2 > h / 2;
    return {
      anchor: { x: w / 2, y: low ? 0 : h, width: 0, height: 0 },
      side: low ? ("bottom" as const) : ("top" as const),
    };
  }
  const tall = box.height > h * 0.4;
  if (!tall) return { anchor: box, side: "bottom" as const };
  if (Math.max(box.x, w - box.x - box.width) < CARD + GAP * 4) {
    // No room beside it: over its lower part.
    const bottom = { x: box.x + box.width / 2, y: box.y + box.height, width: 0, height: 0 };
    return { anchor: bottom, side: "top" as const };
  }
  return { anchor: box, side: rtl ? ("left" as const) : ("right" as const) };
}

function CoachMark({
  id,
  step,
  number,
  total,
  pathname,
  onNext,
}: {
  id: TourId;
  step: TourStep;
  number: number;
  total: number;
  pathname: string;
  onNext: () => void;
}) {
  const t = useTranslations("Tours");
  const rtl = useDirection() === "rtl";
  const here = pathname === step.href;
  const box = useTarget(step.target, here);

  // Leaving the step's page, for example with the browser's back button, ends the tour.
  const arrived = useRef(false);
  useEffect(() => {
    if (here) arrived.current = true;
    else if (arrived.current) endTour();
  }, [here]);

  if (box === undefined) return null;
  const { anchor, side } = placeCard(box, rtl);
  const place = ({ x, y, width, height }: Box) => ({
    transform: `translate(${x}px, ${y}px)`,
    width,
    height,
  });
  // The offsets are measured from the left edge of the window, in both directions.
  const origin = "pointer-events-none fixed top-0 [left:0]";
  const text = (part: "title" | "body") => t(`${id}.${step.key}.${part}`);
  return (
    <Popover open modal>
      {/* Dims the page and leaves the part lit. */}
      <div
        aria-hidden="true"
        className={
          box
            ? `${origin} z-50 rounded-3xl shadow-[0_0_0_200vmax_rgb(0_0_0/0.6)] outline-2 outline-accent-text`
            : "fixed inset-0 z-50 bg-black/60"
        }
        style={box ? place(box) : undefined}
      />
      <PopoverAnchor asChild>
        <div aria-hidden="true" className={origin} style={place(anchor)} />
      </PopoverAnchor>
      <PopoverContent
        side={side}
        align={side === "bottom" || side === "top" ? "center" : "start"}
        sideOffset={14}
        collisionPadding={12}
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className="z-[60] flex w-80 flex-col gap-2 border-line p-[18px]"
        onEscapeKeyDown={endTour}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <p className="text-micro text-text-muted">{t("step", { step: number, total })}</p>
        <h2 id="tour-title" className="font-sans text-h9 font-semibold">
          {text("title")}
        </h2>
        <p id="tour-body" className="text-body-xxs text-text-muted">
          {text("body")}
        </p>
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="quiet" size="sm" onClick={endTour}>
            {t("skip")}
          </Button>
          <Button autoFocus size="sm" className="rounded-xl" onClick={onNext}>
            {t(number === total ? "done" : "next")}
          </Button>
        </div>
        {box && window.innerWidth >= 768 && <PopoverArrow />}
      </PopoverContent>
    </Popover>
  );
}
