"use client";

import { useTranslations } from "next-intl";
import { Add, Paperclip2 } from "@/components/icons";
import { Button } from "@/components/ui/button";

/** Reply box pinned to the bottom of the thread. */
export function Composer() {
  const t = useTranslations("Chat");
  return (
    <div className="px-2.5 pb-2.5">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-2 rounded-[28px] border border-line bg-surface p-4"
      >
        <label className="sr-only" htmlFor="reply">
          {t("composer.placeholder")}
        </label>
        <input
          id="reply"
          placeholder={t("composer.placeholder")}
          className="h-10 rounded-lg bg-transparent px-3 text-sm text-text-strong outline-none placeholder:text-text-muted"
        />
        <div className="flex items-center justify-between border-t border-line pt-3">
          <div className="flex gap-1">
            <button
              type="button"
              aria-label={t("composer.add")}
              className="inline-flex size-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted"
            >
              <Add className="size-4" />
            </button>
            <button
              type="button"
              aria-label={t("composer.attach")}
              className="inline-flex size-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted"
            >
              <Paperclip2 className="size-4" />
            </button>
          </div>
          <Button type="submit" className="h-10 rounded-lg px-4 text-sm font-semibold">
            {t("composer.send")}
          </Button>
        </div>
      </form>
    </div>
  );
}
