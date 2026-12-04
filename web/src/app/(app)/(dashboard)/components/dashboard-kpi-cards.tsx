import {
  CalendarCheckIcon,
  LogInIcon,
  LogOutIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  WalletIcon,
  type LucideIcon,
} from 'lucide-react';
import { KpiFilterCard } from '@/components/kpi-filter-card';
import { Card } from '@/components/ui/card';
import { formatCurrencyBR } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  comparisonDetails,
  formatVariation,
  variationOf,
} from '@/app/(app)/(dashboard)/utils/functions';
import { RESERVATIONS_PATH } from '@/app/(app)/reservations/utils/constants';
import type { Period } from '@/constants/period';
import type { DashboardData } from '@/schemas/dashboard';

type KpiProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  variation?: number | null;
  hint?: string;
  /** Explains the comparison on hover or focus, like the sidebar's tooltips. */
  details?: { title: string; lines: string[] } | null;
  /** Opens the reservations table filtered by this KPI. */
  href?: string;
};

function Kpi({
  icon: Icon,
  label,
  value,
  variation,
  hint,
  details,
  href,
  accent = false,
}: KpiProps & { accent?: boolean }) {
  const card = (
    <Card className="items-start gap-3 px-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-xl sm:size-12',
          accent
            ? 'bg-tertiary/15 text-tertiary'
            : 'bg-primary/10 text-primary',
        )}
      >
        <Icon className="size-5 sm:size-6" />
      </span>
      <div className="w-full min-w-0 space-y-0.5">
        <p
          className={cn(
            'text-muted-foreground text-sm sm:truncate',
            href && 'group-hover/kpi:text-primary',
          )}
        >
          {label}
        </p>
        <p className="font-heading truncate text-xl font-bold tracking-tight sm:text-2xl">
          {value}
        </p>
        {details ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <p
                  tabIndex={0}
                  className="focus-visible:ring-ring relative z-10 w-fit cursor-help rounded-sm underline decoration-dotted underline-offset-4 outline-none focus-visible:ring-2"
                />
              }
            >
              <ComparisonLine variation={variation} hint={hint} />
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              className="max-w-64 flex-col items-start"
            >
              <span className="font-semibold">{details.title}</span>
              {details.lines.map((line) => (
                <span key={line} className="opacity-80">
                  {line}
                </span>
              ))}
            </TooltipContent>
          </Tooltip>
        ) : (
          <p className="text-muted-foreground text-xs sm:truncate">{hint}</p>
        )}
      </div>
    </Card>
  );
  if (!href) return card;
  return (
    <KpiFilterCard href={href} label={`Ver reservas: ${label.toLowerCase()}`}>
      {card}
    </KpiFilterCard>
  );
}

function ComparisonLine({
  variation,
  hint,
}: {
  variation?: number | null;
  hint?: string;
}) {
  if (variation === null || variation === undefined) {
    return <span className="text-muted-foreground text-xs">{hint}</span>;
  }
  const rising = variation >= 0;
  const VariationIcon = rising ? TrendingUpIcon : TrendingDownIcon;
  return (
    <span
      className={cn(
        'flex items-center gap-1 text-xs',
        rising ? 'text-primary' : 'text-destructive',
      )}
    >
      <VariationIcon aria-hidden className="size-3.5" />
      <span className="font-medium">{formatVariation(variation)}</span>
      <span className="text-muted-foreground truncate">
        vs. <span className="hidden sm:inline">período </span>anterior
      </span>
    </span>
  );
}

export function DashboardKpiCards({
  data,
  period,
}: {
  data: DashboardData;
  period: Period;
}) {
  const { from, to } = data.comparison.current;
  const details = comparisonDetails(
    data.comparison,
    data.reservations.current > 0,
  );
  return (
    <section
      aria-label="Indicadores"
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
    >
      <Kpi
        icon={WalletIcon}
        label="Receita das estadias"
        value={formatCurrencyBR(data.revenue.current)}
        variation={variationOf(
          Number(data.revenue.current),
          Number(data.revenue.previous),
        )}
        hint={details?.hint ?? 'Sem período anterior'}
        details={details}
      />
      <Kpi
        accent
        icon={CalendarCheckIcon}
        label="Estadias iniciadas"
        href={`${RESERVATIONS_PATH}?status=ACTIVE&checkInFrom=${from}&checkInTo=${to}&period=${period}`}
        value={String(data.reservations.current)}
        variation={variationOf(
          data.reservations.current,
          data.reservations.previous,
        )}
        hint={details?.hint ?? 'Sem período anterior'}
        details={details}
      />
      <Kpi
        icon={LogInIcon}
        label="Pets chegando hoje"
        href={
          data.today
            ? `${RESERVATIONS_PATH}?status=ACTIVE&checkIn=${data.today}`
            : undefined
        }
        value={String(data.checkInsToday)}
        hint="Clique para ver as reservas"
      />
      <Kpi
        accent
        icon={LogOutIcon}
        label="Pets saindo hoje"
        href={
          data.today
            ? `${RESERVATIONS_PATH}?status=ACTIVE&checkOut=${data.today}`
            : undefined
        }
        value={String(data.checkOutsToday)}
        hint="Clique para ver as reservas"
      />
    </section>
  );
}
