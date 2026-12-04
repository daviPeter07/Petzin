'use client';

import { ChartColumnIcon } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { formatMonthYearBR } from '@/lib/format';
import { DashboardEmpty } from './dashboard-empty';
import type { DashboardData } from '@/app/(app)/(dashboard)/utils/types';

const CONFIG = {
  reservations: { label: 'Reservas', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export function DashboardMonthlyChart({
  months,
}: {
  months: DashboardData['reservationsByMonth'];
}) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Reservas por mês</CardTitle>
        <CardDescription>
          Reservas confirmadas nos últimos meses.
        </CardDescription>
      </CardHeader>
      {months.length === 0 ? (
        <DashboardEmpty
          icon={ChartColumnIcon}
          title="Ainda não há histórico"
          description="A evolução mês a mês aparece depois das primeiras reservas."
        />
      ) : (
        <ChartContainer
          config={CONFIG}
          className="aspect-auto min-h-64 w-full flex-1 px-4"
        >
          <BarChart data={months} margin={{ left: 4, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={0}
              tickFormatter={formatMonthYearBR}
            />
            <YAxis
              width={32}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <ChartTooltip
              cursor={{ fill: 'var(--muted)' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => formatMonthYearBR(String(value))}
                />
              }
            />
            <Bar
              dataKey="reservations"
              fill="var(--color-reservations)"
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
            />
          </BarChart>
        </ChartContainer>
      )}
    </Card>
  );
}
