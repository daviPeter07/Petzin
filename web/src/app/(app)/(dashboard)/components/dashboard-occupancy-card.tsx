'use client';

import {
  DoorOpenIcon,
  HouseIcon,
  PieChartIcon,
  WrenchIcon,
  type LucideIcon,
} from 'lucide-react';
import { Pie, PieChart } from 'recharts';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';
import { DashboardEmpty } from './dashboard-empty';
import { occupancyRate } from '@/app/(app)/(dashboard)/utils/functions';
import type { DashboardData } from '@/app/(app)/(dashboard)/utils/types';

const CONFIG = {
  occupied: { label: 'Ocupados', color: 'var(--primary)' },
  rest: { label: 'Disponíveis', color: 'var(--secondary)' },
} satisfies ChartConfig;

function Row({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
}) {
  return (
    <li className="flex items-center gap-3 text-sm">
      <Icon aria-hidden className="text-muted-foreground size-4" />
      <span className="flex-1">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </li>
  );
}

export function DashboardOccupancyCard({
  occupancy,
}: {
  occupancy: DashboardData['occupancy'];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ocupação hoje</CardTitle>
        <CardDescription>Canis ocupados sobre os disponíveis.</CardDescription>
      </CardHeader>
      {occupancy === null ? (
        <DashboardEmpty
          icon={PieChartIcon}
          title="Sem dados de ocupação"
          description="A ocupação dos canis aparece assim que houver reservas."
        />
      ) : (
        <div className="flex flex-col items-center gap-5 px-4 sm:flex-row sm:items-center xl:flex-col">
          <div className="relative size-44 shrink-0">
            <ChartContainer config={CONFIG} className="size-full">
              <PieChart>
                <Pie
                  data={[
                    {
                      name: 'occupied',
                      value: occupancy.occupied,
                      fill: 'var(--color-occupied)',
                    },
                    {
                      name: 'rest',
                      value: occupancy.free,
                      fill: 'var(--color-rest)',
                    },
                  ]}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="74%"
                  outerRadius="100%"
                  startAngle={90}
                  endAngle={-270}
                  strokeWidth={0}
                  cornerRadius={8}
                />
              </PieChart>
            </ChartContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="font-heading text-3xl font-bold">
                  {occupancyRate(occupancy)}%
                </p>
                <p className="text-muted-foreground text-xs">Ocupação</p>
              </div>
            </div>
          </div>
          <ul className="w-full space-y-3">
            <Row icon={HouseIcon} label="Ocupados" value={occupancy.occupied} />
            <Row icon={DoorOpenIcon} label="Livres" value={occupancy.free} />
            <Row
              icon={WrenchIcon}
              label="Inativos"
              value={occupancy.inactive}
            />
            <li className="bg-muted flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium">
              <span>Total de canis</span>
              <span className="tabular-nums">
                {occupancy.occupied + occupancy.free + occupancy.inactive}
              </span>
            </li>
          </ul>
        </div>
      )}
    </Card>
  );
}
