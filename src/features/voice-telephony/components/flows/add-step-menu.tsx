"use client";

import { useState, type DragEvent } from "react";
import { Add } from "@/components/icons";
import { useDirection } from "@/components/ui/direction";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { FlowText } from "../../hooks/use-flow-text";
import { getDragged, isStepDrag, type Dragged } from "../../lib/flow-drag";
import { pickerPopover, StepPicker, type Addable } from "./step-picker";

/** The + on a line, and the menu of steps that fit there (Figma 2047:30246). */
export function AddStepMenu({
  text,
  nodeName,
  exitName,
  canAdd,
  onOpen,
  onAdd,
  onDrop,
}: {
  text: FlowText;
  nodeName: string;
  exitName: string;
  canAdd: (type: Addable) => boolean;
  onOpen: () => void;
  onAdd: (type: Addable) => void;
  onDrop: (dragged: Dragged) => void;
}) {
  const { t } = text;
  const dir = useDirection();
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState(false);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) onOpen();
      }}
    >
      <PopoverTrigger
        aria-label={t("canvas.addAt", { name: nodeName, exit: exitName })}
        onDragOver={(e: DragEvent) => {
          if (!isStepDrag(e.dataTransfer)) return;
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e: DragEvent) => {
          e.preventDefault();
          setOver(false);
          const dragged = getDragged(e.dataTransfer);
          if (dragged) onDrop(dragged);
        }}
        className={cn(
          // The ring around it makes a small button easy to hit.
          "relative flex size-6 items-center justify-center rounded-full border border-line bg-surface text-text-muted outline-none after:absolute after:-inset-2 after:rounded-full hover:border-accent-text hover:text-accent-text focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:border-accent-text data-[state=open]:text-accent-text",
          over && "scale-150 border-accent-text text-accent-text",
        )}
      >
        <Add className="size-3.5" />
      </PopoverTrigger>
      <PopoverContent
        collisionPadding={12}
        dir={dir}
        aria-label={t("addStep.title")}
        className={pickerPopover}
      >
        <StepPicker
          text={text}
          subtitle={
            <>
              <bdi>{nodeName}</bdi> · {exitName}
            </>
          }
          canAdd={canAdd}
          onAdd={(type) => {
            setOpen(false);
            onAdd(type);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
