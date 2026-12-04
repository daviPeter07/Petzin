import { AppLogo } from '@/components/layout/app-logo';
import { AppSidebar } from '@/components/layout/app-sidebar';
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
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4 pb-36 sm:p-6 md:pb-6">
          {children}
        </div>
      </SidebarInset>
      <MobileTabBar />
    </SidebarProvider>
  );
}
