import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "@/components/panels/app-sidebar";

// App shell: floating sidebar rail + main column. Each page renders its own
// header so the breadcrumb can name the section. The shell is viewport-high;
// the main column scrolls, so a page can pin parts (like the chat composer).
export default function AppLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-dvh overflow-hidden">
        <AppSidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">{children}</div>
      </div>
    </TooltipProvider>
  );
}
