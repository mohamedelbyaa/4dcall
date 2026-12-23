import { TooltipProvider } from "@/components/ui/tooltip";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppToaster } from "@/components/layout/app-toaster";
import { Softphone } from "@/features/voice-telephony";

// App shell: floating sidebar rail + main column. Each page renders its own
// header so the breadcrumb can name the section. The shell is viewport-high;
// the main column scrolls, so a page can pin parts (like the chat composer).
export default function AppLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-dvh overflow-hidden">
        <AppSidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
          {/* URL state for filters, search and pages (nuqs). */}
          <NuqsAdapter>{children}</NuqsAdapter>
        </div>
      </div>
      {/* Softphone on every screen (D-026, MOD-03 5.1). */}
      <Softphone />
      <AppToaster />
    </TooltipProvider>
  );
}
