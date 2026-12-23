"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Link, usePathname } from "@/i18n/navigation";
import { useDirection } from "@/components/ui/direction";
import { cn } from "@/lib/utils";
import { navGroups } from "./nav-items";

export function AppSidebar() {
  const t = useTranslations("Nav");
  const app = useTranslations("App");
  const pathname = usePathname();
  const dir = useDirection();

  return (
    <div className="sticky top-0 flex h-dvh w-rail shrink-0 py-4 ps-0">
      <nav aria-label={t("label")} className="flex w-16 flex-col gap-4 rounded-3xl px-3 py-4">
        <div className="flex h-8 items-center justify-center">
          <Image
            src="/images/4d-company.webp"
            width={40}
            height={40}
            alt={app("name")}
            className="size-8 object-contain"
          />
        </div>

        <div className="flex flex-col gap-2">
          {navGroups.map((group, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              {i > 0 && <span className="my-1 h-px w-5 bg-line" />}
              {group.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <Tooltip key={item.key}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        aria-label={t(item.key)}
                        className={cn(
                          "relative flex h-9 w-10 items-center justify-center rounded-xl text-text-muted transition-colors hover:text-text-strong",
                          active &&
                            "border border-line bg-surface text-text-strong shadow-[0_1px_3px_rgb(15_23_43/0.05)] dark:bg-surface-muted",
                        )}
                      >
                        <Icon className="size-4" />
                        {item.dot && (
                          <span className="absolute end-2 top-1.5 size-1.5 rounded-full bg-unread ring-2 ring-page" />
                        )}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side={dir === "rtl" ? "left" : "right"} dir={dir}>
                      {t(item.key)}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-auto flex justify-center border-t border-line pt-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-surface-muted text-sm font-medium text-avatar-text">
            LA
          </span>
        </div>
      </nav>
    </div>
  );
}
