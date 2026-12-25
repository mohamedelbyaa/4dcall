"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { Role } from "@/features/organization";
import { useRouter } from "@/i18n/navigation";
import { startTour } from "../../lib/tour-store";
import { stepPage, tours, toursFor } from "../../lib/tours";

/** The tours of this role, to see again. `appRole` = who is signed in, `role` = whose help this is. */
export function TourList({ role, appRole }: { role: Role; appRole: Role }) {
  const t = useTranslations("Tours");
  const router = useRouter();
  return (
    <section aria-labelledby="help-tours" className="flex flex-col gap-3">
      <h2 id="help-tours" className="text-h9 font-semibold">
        {t("helpTitle")}
      </h2>
      <ul className="divide-y divide-line rounded-3xl bg-surface">
        {toursFor(role).map((id) => (
          <li key={id} className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1 text-body-xxs font-medium">{t(`names.${id}`)}</span>
            <span className="text-micro text-text-muted">
              {t("steps", { count: tours[id].length })}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl"
              aria-label={t("startOf", { name: t(`names.${id}`) })}
              onClick={() => {
                startTour(id);
                router.push(stepPage(id, 0, appRole));
              }}
            >
              {t("start")}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
