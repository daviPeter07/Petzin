'use client';

import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { QUICK_CREATE_ITEMS } from '@/constants/quick-create';

function QuickCreateItems() {
  return QUICK_CREATE_ITEMS.map(
    ({ key, label, description, href, icon: Icon }) => (
      <DropdownMenuItem
        key={key}
        render={<Link href={href} />}
        className="gap-3 py-2"
      >
        <span className="bg-primary/10 text-primary grid size-8 shrink-0 place-items-center rounded-lg">
          <Icon aria-hidden className="size-4" />
        </span>
        <span className="flex flex-col">
          <span className="font-medium">{label}</span>
          <span className="text-muted-foreground text-xs">{description}</span>
        </span>
      </DropdownMenuItem>
    ),
  );
}

/** Every "create" in one place, in the header (desktop). */
export function QuickCreateButton() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button className="hidden md:inline-flex" />}
      >
        <PlusIcon />
        Novo
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <QuickCreateItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The same menu on phones, from the floating + of screens without an action of their own (the dashboard). */
export function QuickCreateFab() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Novo cadastro"
        className="bg-primary text-primary-foreground focus-visible:ring-ring fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-30 grid size-14 place-items-center rounded-full shadow-lg transition-transform outline-none focus-visible:ring-3 active:scale-95 motion-reduce:transition-none md:hidden print:hidden"
      >
        <PlusIcon aria-hidden className="size-6" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="end"
        sideOffset={8}
        className="w-60"
      >
        <QuickCreateItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
