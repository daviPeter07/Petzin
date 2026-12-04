import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export type SummaryCardTone =
  'primary' | 'highlight' | 'warning' | 'destructive';

export type SummaryCard = {
  key: string;
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: SummaryCardTone;
};

const TONE_CLASSES: Record<SummaryCardTone, string> = {
  primary: 'bg-primary/10 text-primary ring-primary/20',
  highlight: 'bg-highlight/25 text-foreground ring-highlight/50',
  warning: 'bg-warning/15 text-warning ring-warning/30',
  destructive: 'bg-destructive/10 text-destructive ring-destructive/20',
};

/** The listing's KPIs, above the table. */
export function SummaryCards({
  cards,
  isLoading = false,
}: {
  cards: SummaryCard[];
  isLoading?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map(({ key, label, value, icon: Icon, tone = 'primary' }) => (
        <Card
          key={key}
          className="flex-row items-center justify-between gap-3 px-4 py-4 sm:px-5"
        >
          <div className="min-w-0 space-y-2">
            <p className="text-muted-foreground text-xs font-medium sm:text-sm">
              {label}
            </p>
            {isLoading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <p className="font-heading text-xl leading-none font-bold tracking-tight sm:text-2xl">
                {value}
              </p>
            )}
          </div>
          <span
            className={cn(
              'hidden size-10 shrink-0 place-items-center rounded-full ring-1 sm:grid',
              TONE_CLASSES[tone],
            )}
          >
            <Icon className="size-5" />
          </span>
        </Card>
      ))}
    </div>
  );
}
