'use client';

import Link from 'next/link';
import { LogOutIcon, XIcon } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AppLogo } from '@/components/layout/app-logo';
import { LightSheet } from '@/components/layout/light-sheet';
import {
  NAVIGATION_GROUP_LABELS,
  navigation,
  type NavigationItem,
} from '@/constants/navigation';
import { useCurrentUser, useLogout } from '@/hooks/use-auth';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { groupNavigation, isAtHref } from '@/utils/navigation';

type MoreSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
};

/** The phone's menu: every screen in the sidebar's groups and the account. */
export function MoreSheet({ open, onOpenChange, pathname }: MoreSheetProps) {
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  const renderItem = (item: NavigationItem) => {
    const isActive = isAtHref(pathname, item.href);

    return (
      <li
        key={item.key}
        className={item.key === 'dashboard' ? 'col-span-2' : undefined}
      >
        <Link
          href={item.href}
          onClick={() => onOpenChange(false)}
          aria-current={isActive ? 'page' : undefined}
          className={cn(
            'focus-visible:ring-ring flex h-full min-h-13 items-center gap-2.5 rounded-xl border p-2 pr-2.5 text-[13px] leading-tight font-medium shadow-xs transition-[background-color,scale] outline-none focus-visible:ring-2 active:scale-[0.98] motion-reduce:transition-none',
            isActive
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'bg-card active:bg-muted',
          )}
        >
          <span
            aria-hidden
            className={cn(
              'grid size-9 shrink-0 place-items-center rounded-lg',
              isActive
                ? 'bg-highlight text-highlight-foreground'
                : 'bg-primary/10 text-primary',
            )}
          >
            <item.icon className="size-[18px]" />
          </span>
          <span className="min-w-0">{item.title}</span>
        </Link>
      </li>
    );
  };

  return (
    <LightSheet open={open} onOpenChange={onOpenChange} title="Menu">
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-2 border-b pb-2">
          <AppLogo />
          <button
            type="button"
            aria-label="Fechar o menu"
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground focus-visible:ring-ring -mr-2 grid size-10 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-2"
          >
            <XIcon aria-hidden className="size-5" />
          </button>
        </div>

        <nav aria-label="Telas" className="space-y-3">
          {groupNavigation(navigation).map((section, index) => (
            <div key={section.group ?? `section-${index}`}>
              {section.group && (
                <h3 className="text-muted-foreground mb-1.5 px-1 text-xs font-medium">
                  {NAVIGATION_GROUP_LABELS[section.group]}
                </h3>
              )}
              <ul className="grid grid-cols-2 gap-2">
                {section.items.map(renderItem)}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-1 border-t pt-2">
          {user && (
            <div className="flex items-center gap-3 px-2 py-2">
              <Avatar className="size-8">
                <AvatarFallback>{initials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {user.email}
                </span>
              </div>
            </div>
          )}
          <button
            type="button"
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
            className="text-destructive hover:bg-muted focus-visible:ring-ring flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm outline-none focus-visible:ring-2"
          >
            <LogOutIcon aria-hidden className="size-5" />
            Sair
          </button>
        </div>
      </div>
    </LightSheet>
  );
}
