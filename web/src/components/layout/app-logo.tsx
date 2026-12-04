import { PawPrintIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AppLogo({ className }: { className?: string }) {
  return (
    <span className={cn('flex min-w-0 items-center gap-3', className)}>
      <span className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-xl">
        <PawPrintIcon className="size-5" />
      </span>
      <span className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
        <span className="font-heading truncate text-base font-bold">
          PetzIn
        </span>
        <span className="text-muted-foreground truncate text-xs">
          Hotel para pets
        </span>
      </span>
    </span>
  );
}
