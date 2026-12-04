'use client';

import { PencilIcon } from 'lucide-react';
import { useState } from 'react';
import { StatusChip } from '@/components/details/status-chip';
import { PageHeader } from '@/components/layout/page-header';
import {
  ServerTable,
  type ServerColumn,
} from '@/components/table/server-table';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentDailyRate } from '@/hooks/use-daily-rates';
import { useTableState } from '@/hooks/use-table-state';
import { formatCurrencyBR, formatDateBR, formatDateTimeBR } from '@/lib/format';
import type { DailyRate } from '@/schemas/daily-rate';
import { useDailyRateHistory } from '../utils/functions';
import { DailyRateModal } from './daily-rate-modal';

const HISTORY_COLUMNS: ServerColumn<DailyRate>[] = [
  {
    key: 'amount',
    header: 'Diária',
    cell: (rate) => (
      <span className="font-medium">{formatCurrencyBR(rate.amount)}</span>
    ),
  },
  {
    key: 'createdAt',
    header: 'Definida em',
    cell: (rate) => formatDateTimeBR(rate.createdAt),
  },
  {
    key: 'current',
    header: 'Situação',
    cell: (rate) =>
      rate.current ? (
        <StatusChip tone="success" label="Atual" />
      ) : (
        <StatusChip tone="muted" label="Anterior" />
      ),
  },
];

const NO_FILTERS: readonly string[] = [];

export function SettingsView() {
  const current = useCurrentDailyRate();
  const state = useTableState(NO_FILTERS);
  const history = useDailyRateHistory(state);
  const [isRateOpen, setIsRateOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Diária do hotel e histórico de valores."
      />

      <Card className="from-primary/10 to-card flex-col gap-4 bg-linear-to-br p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-muted-foreground text-sm font-medium">
            Diária por canil
          </p>
          {current.isPending ? (
            <Skeleton className="h-9 w-40" />
          ) : current.isError ? (
            <p className="text-destructive text-sm">
              Não foi possível carregar a diária.
            </p>
          ) : (
            <p className="font-heading text-3xl font-bold tracking-tight">
              {formatCurrencyBR(current.data.amount)}
              <span className="text-muted-foreground ml-1 text-base font-medium">
                / noite
              </span>
            </p>
          )}
          <p className="text-muted-foreground max-w-xl text-sm">
            Um ou dois pets no mesmo canil pagam a mesma diária. Reservas já
            feitas mantêm o valor da época
            {current.data &&
              `; este vale desde ${formatDateBR(current.data.createdAt)}`}
            .
          </p>
        </div>
        <Button
          size="lg"
          onClick={() => setIsRateOpen(true)}
          disabled={!current.data}
        >
          <PencilIcon />
          Alterar diária
        </Button>
      </Card>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">
          Histórico de diárias
        </h2>
        <ServerTable
          title="Histórico de diárias"
          columns={HISTORY_COLUMNS}
          rows={history.data?.data ?? []}
          total={history.data?.meta.total ?? 0}
          lastPage={history.data?.meta.lastPage ?? 1}
          isLoading={history.isPending}
          isFetching={history.isFetching}
          state={state}
          itemName={(rate) => formatCurrencyBR(rate.amount)}
        />
      </section>

      <DailyRateModal
        open={isRateOpen}
        onOpenChange={setIsRateOpen}
        currentAmount={current.data?.amount}
      />
    </>
  );
}
