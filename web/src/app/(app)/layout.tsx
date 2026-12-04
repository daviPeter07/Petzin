import { AppLogo } from '@/components/layout/app-logo';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { QuickCreateButton } from '@/components/layout/quick-create';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { MobileTabBar } from '@/components/layout/mobile-tab-bar/mobile-tab-bar';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';

export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="overflow-x-hidden">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1 hidden md:inline-flex" />
          <AppLogo className="md:hidden" />
          <div className="ml-auto flex items-center gap-2">
            <QuickCreateButton />
            <ThemeToggle />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4 pb-36 sm:p-6 md:pb-6">
          {children}
        </div>
      </SidebarInset>
      <MobileTabBar />
    </SidebarProvider>
  );
}
