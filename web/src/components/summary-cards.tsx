'use client';

import type { LucideIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { parseAsString, useQueryState } from 'nuqs';
import { KpiFilterCard } from '@/components/kpi-filter-card';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export type SummaryCardTone =
  'primary' | 'tertiary' | 'highlight' | 'destructive';

export type SummaryCard = {
  key: string;
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: SummaryCardTone;
  /** Makes the KPI a filter: the listing's URL with this KPI's filter applied. */
  href?: string;
  /** The listing is filtered exactly as this KPI filters it. */
  active?: boolean;
};

const TONE_CLASSES: Record<SummaryCardTone, string> = {
  primary: 'bg-primary/10 text-primary ring-primary/20',
  highlight: 'bg-highlight/25 text-foreground ring-highlight/50',
  tertiary: 'bg-tertiary/15 text-tertiary ring-tertiary/30',
  destructive: 'bg-destructive/10 text-destructive ring-destructive/20',
};

const KPI_PARAM = 'kpi';

/** Adds the clicked KPI to a filter URL. */
function withKpi(href: string, key: string) {
  return `${href}${href.includes('?') ? '&' : '?'}${KPI_PARAM}=${key}`;
}

/** The listing's KPIs, above the table. Clicking the lit KPI again clears the filters. */
export function SummaryCards({
  cards,
  isLoading = false,
}: {
  cards: SummaryCard[];
  isLoading?: boolean;
}) {
  const pathname = usePathname();
  // Marks which KPI was clicked: the same filter set from elsewhere (the dashboard,
  // the column filters) doesn't light a KPI up.
  const [clicked] = useQueryState(KPI_PARAM, parseAsString);

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map(
        ({ key, label, value, icon: Icon, tone, href, active }, index) => {
          const card = (
            <Card className="h-full flex-row items-center justify-between gap-3 px-4 py-4 sm:px-5">
              <div className="min-w-0 space-y-2">
                <p
                  className={cn(
                    'text-muted-foreground text-xs font-medium sm:text-sm',
                    href && 'group-hover/kpi:text-primary',
                  )}
                >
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
                  TONE_CLASSES[
                    tone ?? (index % 2 === 0 ? 'primary' : 'tertiary')
                  ],
                )}
              >
                <Icon className="size-5" />
              </span>
            </Card>
          );
          return href ? (
            <KpiFilterCard
              key={key}
              href={active && clicked === key ? pathname : withKpi(href, key)}
              label={`Filtrar: ${label}`}
              active={active && clicked === key}
            >
              {card}
            </KpiFilterCard>
          ) : (
            <div key={key}>{card}</div>
          );
        },
      )}
    </div>
  );
}
