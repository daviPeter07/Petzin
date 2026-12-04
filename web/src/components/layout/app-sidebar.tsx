'use client';

import { Suspense, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDownIcon } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { AppLogo } from '@/components/layout/app-logo';
import { UserMenu } from '@/components/layout/user-menu';
import {
  NAVIGATION_GROUP_LABELS,
  navigation,
  type NavigationGroup,
  type NavigationItem,
} from '@/constants/navigation';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import {
  groupNavigation,
  isAtHref,
  isEditableElement,
} from '@/utils/navigation';

const OPEN_GROUPS_KEY = 'petzin:sidebar-groups';
const OPEN_GROUPS_EVENT = 'petzin:sidebar-groups';

type OpenGroups = Partial<Record<NavigationGroup, boolean>>;

function subscribeOpenGroups(onChange: () => void) {
  window.addEventListener(OPEN_GROUPS_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(OPEN_GROUPS_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function readOpenGroups() {
  try {
    return window.localStorage.getItem(OPEN_GROUPS_KEY) ?? '{}';
  } catch {
    return '{}';
  }
}

function saveOpenGroups(openGroups: OpenGroups) {
  try {
    window.localStorage.setItem(OPEN_GROUPS_KEY, JSON.stringify(openGroups));
  } catch {
    // Private windows may block storage; the group just won't be remembered.
  }
  window.dispatchEvent(new Event(OPEN_GROUPS_EVENT));
}

function useNavigationShortcuts() {
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      if (isEditableElement(event.target)) return;

      const item = navigation.find(({ shortcut }) => shortcut === event.key);
      if (!item) return;

      event.preventDefault();
      router.push(item.href);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);
}

function NavigationLink({
  item,
  isActive,
}: {
  item: NavigationItem;
  isActive: boolean;
}) {
  return (
    <SidebarMenuItem>
      <Tooltip>
        <TooltipTrigger
          render={
            <Link
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative flex items-center gap-2.5 rounded-xl px-3 py-2 pr-12 text-sm font-medium transition-colors outline-none',
                'focus-visible:ring-sidebar-ring focus-visible:ring-2',
                'group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-[0_0_0_1px_var(--sidebar-border)]'
                  : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground',
              )}
            />
          }
        >
          <item.icon className="size-4 shrink-0" />
          <span className="truncate group-data-[collapsible=icon]:hidden">
            {item.title}
          </span>
          <kbd className="border-sidebar-border bg-sidebar text-muted-foreground pointer-events-none absolute top-1/2 right-2 h-5 -translate-y-1/2 rounded-md border px-1 font-sans text-[10px] leading-[18px] font-semibold group-data-[collapsible=icon]:hidden">
            Alt {item.shortcut}
          </kbd>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-64 flex-col items-start">
          <span className="font-semibold">{item.title}</span>
          <span className="opacity-80">{item.description}</span>
        </TooltipContent>
      </Tooltip>
    </SidebarMenuItem>
  );
}

// On a dynamic route (/pets/[id]) the path is only known at request time: the
// prerendered shell shows the menu without the active screen, then it streams in.
export function AppSidebar() {
  return (
    <Suspense fallback={<SidebarNavigation pathname={null} />}>
      <CurrentSidebarNavigation />
    </Suspense>
  );
}

function CurrentSidebarNavigation() {
  return <SidebarNavigation pathname={usePathname()} />;
}

function SidebarNavigation({ pathname }: { pathname: string | null }) {
  const isMobile = useIsMobile();
  const isActive = (href: string) =>
    pathname !== null && isAtHref(pathname, href);
  const { state } = useSidebar();
  const openGroups = JSON.parse(
    useSyncExternalStore(subscribeOpenGroups, readOpenGroups, () => '{}'),
  ) as OpenGroups;

  useNavigationShortcuts();

  // Phones navigate by the dock and its Mais menu.
  if (isMobile) return null;

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <AppLogo />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <div className="via-primary/40 dark:via-border mx-3 h-px bg-linear-to-r from-transparent to-transparent" />

      <SidebarContent>
        <nav
          aria-label="Principal"
          className="flex flex-col gap-1 px-3 py-2 group-data-[collapsible=icon]:px-2"
        >
          {groupNavigation(navigation).map((section, index) => {
            const list = (
              <SidebarMenu className="gap-1">
                {section.items.map((item) => (
                  <NavigationLink
                    key={item.key}
                    item={item}
                    isActive={isActive(item.href)}
                  />
                ))}
              </SidebarMenu>
            );

            if (!section.group) {
              return <div key={`section-${index}`}>{list}</div>;
            }

            const group = section.group;
            const hasActiveItem = section.items.some((item) =>
              isActive(item.href),
            );
            // Reduced to icons, the sidebar always shows every group's icons.
            const isOpen = state === 'collapsed' || (openGroups[group] ?? true);

            return (
              <Collapsible
                key={group}
                open={isOpen}
                onOpenChange={(open) =>
                  saveOpenGroups({ ...openGroups, [group]: open })
                }
              >
                <div className="bg-sidebar-border mx-auto my-2 hidden h-px w-6 group-data-[collapsible=icon]:block" />
                <CollapsibleTrigger
                  className={cn(
                    'hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-sidebar-ring mt-2 mb-1 flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium outline-none group-data-[collapsible=icon]:hidden focus-visible:ring-2',
                    hasActiveItem && !isOpen
                      ? 'text-sidebar-accent-foreground'
                      : 'text-muted-foreground',
                  )}
                >
                  {NAVIGATION_GROUP_LABELS[group]}
                  <ChevronDownIcon
                    aria-hidden
                    className={cn(
                      'size-3.5 transition-transform duration-200',
                      !isOpen && '-rotate-90',
                    )}
                  />
                </CollapsibleTrigger>
                <CollapsibleContent>{list}</CollapsibleContent>
              </Collapsible>
            );
          })}
        </nav>
      </SidebarContent>

      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
