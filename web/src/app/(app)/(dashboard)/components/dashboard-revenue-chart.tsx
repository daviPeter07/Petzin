'use client';

import { ChartLineIcon } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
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
import { formatCurrencyBR, formatDayMonthBR } from '@/lib/format';
import { DashboardEmpty } from './dashboard-empty';
import type { DashboardData } from '@/app/(app)/(dashboard)/utils/types';

const CONFIG = {
  revenue: { label: 'Receita', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export function DashboardRevenueChart({
  points,
  period,
}: {
  points: DashboardData['revenueByDay'];
  period: string;
}) {
  const data = points.map(({ date, revenue }) => ({
    date,
    revenue: Number(revenue),
  }));

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Receita por dia</CardTitle>
        <CardDescription>
          Valor das estadias que começaram, {period}.
        </CardDescription>
      </CardHeader>
      {data.length === 0 ? (
        <DashboardEmpty
          icon={ChartLineIcon}
          title="Nenhuma reserva neste período"
          description="Quando houver reservas confirmadas, a receita de cada dia aparece aqui."
        />
      ) : (
        <ChartContainer
          config={CONFIG}
          className="aspect-auto min-h-64 w-full flex-1 px-4"
        >
          <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--color-revenue)"
                  stopOpacity={0.25}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-revenue)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={28}
              tickFormatter={formatDayMonthBR}
            />
            <YAxis
              width={84}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatCurrencyBR}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => formatDayMonthBR(String(value))}
                  formatter={(value) => (
                    <span className="font-medium tabular-nums">
                      {formatCurrencyBR(Number(value))}
                    </span>
                  )}
                />
              }
            />
            <Area
              dataKey="revenue"
              type="monotone"
              stroke="var(--color-revenue)"
              strokeWidth={2.5}
              fill="url(#revenue-fill)"
            />
          </AreaChart>
        </ChartContainer>
      )}
    </Card>
  );
}
