'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MORE_ITEM, MORE_TAB, navigation } from '@/constants/navigation';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { pickMobileTabs } from '@/utils/mobile-tabs';
import { isAtHref } from '@/utils/navigation';
import { MoreSheet } from './more-sheet';
import { TabBarOpening } from './tab-bar-opening';

const MOVE =
  'transition-transform duration-300 ease-[cubic-bezier(0.3,1.2,0.5,1)] motion-reduce:transition-none';

/** How far from the middle of the dock a tab is, as a share of the dock. */
function shiftOf(index: number, count: number) {
  return (index + 0.5) / count - 0.5;
}

function screenOf(key: string) {
  const item = navigation.find((entry) => entry.key === key);
  return item ?? { ...MORE_ITEM, key: MORE_TAB, href: '' };
}

/** The phone's main navigation: the screen on show rises in a bubble the dock opens for. */
export function MobileTabBar() {
  return useIsMobile() ? <TabBar /> : null;
}

function TabBar() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const tabs = pickMobileTabs(navigation.map((item) => item.key));
  const screen = tabs.findIndex(
    (key) => key !== MORE_TAB && isAtHref(pathname, screenOf(key).href),
  );
  // A screen outside the dock was opened from Mais.
  const active = screen === -1 ? tabs.indexOf(MORE_TAB) : screen;
  const shift = shiftOf(active, tabs.length);
  const BubbleIcon = screenOf(tabs[active]).icon;

  const tabClass = (isActive: boolean) =>
    cn(
      'focus-visible:ring-ring flex h-14 w-full flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-inset',
      isActive ? 'text-primary font-medium' : 'text-muted-foreground',
    );

  return (
    <>
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 [overflow-x:clip] pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
      >
        {/* Twice as wide as the screen, so the opening reaches both ends. */}
        <div
          aria-hidden
          className={cn('absolute inset-y-0 left-[-50%] flex w-[200%]', MOVE)}
          style={{ transform: `translateX(${shift * 50}%)` }}
        >
          <TabBarOpening />
        </div>
        <div
          aria-hidden
          className={cn('pointer-events-none absolute inset-x-0 -top-5', MOVE)}
          style={{ transform: `translateX(${shift * 100}%)` }}
        >
          <span className="bg-highlight text-highlight-foreground mx-auto grid size-11 place-items-center rounded-full shadow-md">
            <BubbleIcon className="size-5" />
          </span>
        </div>

        <ul className="relative flex px-1">
          {tabs.map((key, position) => {
            const { title, icon: Icon, href } = screenOf(key);
            const isActive = position === active;
            const content = (
              <>
                <Icon
                  aria-hidden
                  className={cn(
                    'size-5 transition-opacity',
                    isActive && 'opacity-0',
                  )}
                />
                {title}
              </>
            );

            return (
              <li key={key} className="min-w-0 flex-1">
                {key === MORE_TAB ? (
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={moreOpen}
                    onClick={() => setMoreOpen(true)}
                    className={tabClass(isActive)}
                  >
                    {content}
                  </button>
                ) : (
                  <Link
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    className={tabClass(isActive)}
                  >
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <MoreSheet
        open={moreOpen}
        onOpenChange={setMoreOpen}
        pathname={pathname}
      />
    </>
  );
}
