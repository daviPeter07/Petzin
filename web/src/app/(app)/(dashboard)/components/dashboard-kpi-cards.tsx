import {
  CalendarCheckIcon,
  LogInIcon,
  LogOutIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  WalletIcon,
  type LucideIcon,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatCurrencyBR } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  formatVariation,
  variationOf,
} from '@/app/(app)/(dashboard)/utils/functions';
import type { DashboardData } from '@/app/(app)/(dashboard)/utils/types';

type KpiProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  variation?: number | null;
  hint?: string;
};

function Kpi({ icon: Icon, label, value, variation, hint }: KpiProps) {
  const rising =
    variation !== null && variation !== undefined && variation >= 0;
  const VariationIcon = rising ? TrendingUpIcon : TrendingDownIcon;

  return (
    <Card className="items-start gap-3 px-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
      <span className="bg-primary/10 text-primary grid size-10 shrink-0 place-items-center rounded-xl sm:size-12">
        <Icon className="size-5 sm:size-6" />
      </span>
      <div className="w-full min-w-0 space-y-0.5">
        <p className="text-muted-foreground text-sm sm:truncate">{label}</p>
        <p className="font-heading truncate text-xl font-bold tracking-tight sm:text-2xl">
          {value}
        </p>
        {variation !== null && variation !== undefined ? (
          <p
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
          </p>
        ) : (
          <p className="text-muted-foreground text-xs sm:truncate">{hint}</p>
        )}
      </div>
    </Card>
  );
}

export function DashboardKpiCards({ data }: { data: DashboardData }) {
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
        hint="Sem período anterior"
      />
      <Kpi
        icon={CalendarCheckIcon}
        label="Reservas confirmadas"
        value={String(data.reservations.current)}
        variation={variationOf(
          data.reservations.current,
          data.reservations.previous,
        )}
        hint="Sem período anterior"
      />
      <Kpi
        icon={LogInIcon}
        label="Entradas hoje"
        value={String(data.checkInsToday)}
        hint="Pets que chegam hoje"
      />
      <Kpi
        icon={LogOutIcon}
        label="Saídas hoje"
        value={String(data.checkOutsToday)}
        hint="Pets que vão embora hoje"
      />
    </section>
  );
}
