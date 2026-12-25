import { setRequestLocale } from "next-intl/server";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { HeaderToolsProvider } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppToaster } from "@/components/layout/app-toaster";
import {
  AccountMenu,
  NotificationBell,
  NotificationDemo,
  SearchPalette,
  SearchTrigger,
  TourHost,
} from "@/features/onboarding-home";
import { getViewer } from "@/features/organization";
import { Softphone } from "@/features/voice-telephony";

// App shell: floating sidebar rail + main column. Each page renders its own
// header so the breadcrumb can name the section. The shell is viewport-high;
// the main column scrolls, so a page can pin parts (like the chat composer).
export default async function AppLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const viewer = await getViewer();

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-dvh overflow-hidden">
        <AppSidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
          {/* URL state for filters, search and pages (nuqs). */}
          <NuqsAdapter>
            <HeaderToolsProvider
              search={<SearchTrigger />}
              notifications={<NotificationBell />}
              account={<AccountMenu viewer={viewer} />}
            >
              {children}
            </HeaderToolsProvider>
          </NuqsAdapter>
        </div>
      </div>
      {/* Softphone on every screen (D-026, MOD-03 5.1). */}
      <Softphone demo={<NotificationDemo />} />
      <SearchPalette viewer={viewer} />
      <TourHost role={viewer.role} />
      <AppToaster />
    </TooltipProvider>
  );
}
