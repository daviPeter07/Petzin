import { cn } from '@/lib/utils';
import { PawPrintIcon } from 'lucide-react';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DashboardEmpty } from './dashboard-empty';
import { speciesIcon } from '@/constants/pet';
import { shareOf } from '@/app/(app)/(dashboard)/utils/functions';
import type { DashboardData } from '@/schemas/dashboard';

/** Bars by rank (most common first): green, amber, then the supporting tones. */
const BAR_COLORS = [
  'bg-primary',
  'bg-tertiary',
  'bg-highlight',
  'bg-muted-foreground',
];

/** The four most common species; the rest are summed as "Outras". */
const MAX_ROWS = 4;

export function DashboardSpeciesCard({
  stays,
}: {
  stays: DashboardData['staysBySpecies'];
}) {
  const total = stays.reduce((sum, item) => sum + item.stays, 0);
  const rows =
    stays.length <= MAX_ROWS
      ? stays
      : [
          ...stays.slice(0, MAX_ROWS - 1),
          {
            species: { id: 'others', name: 'Outras' },
            stays: stays
              .slice(MAX_ROWS - 1)
              .reduce((sum, item) => sum + item.stays, 0),
          },
        ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hospedagens por espécie</CardTitle>
        <CardDescription>Quem mais se hospeda no hotel.</CardDescription>
      </CardHeader>
      {total === 0 ? (
        <DashboardEmpty
          icon={PawPrintIcon}
          title="Nenhuma hospedagem ainda"
          description="A divisão por espécie aparece com as reservas."
        />
      ) : (
        <ul className="space-y-4 px-4">
          {rows.map(({ species, stays: count }, index) => {
            const Icon = speciesIcon(species.name);
            const share = shareOf(count, total);

            return (
              <li key={species.id} className="flex items-center gap-3 text-sm">
                <Icon aria-hidden className="text-muted-foreground size-4" />
                <span className="w-20 truncate">{species.name}</span>
                <div
                  role="progressbar"
                  aria-label={species.name}
                  aria-valuenow={share}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="bg-secondary h-2.5 flex-1 overflow-hidden rounded-full"
                >
                  <div
                    className={cn('h-full rounded-full', BAR_COLORS[index])}
                    style={{ width: `${share}%` }}
                  />
                </div>
                <span className="w-10 text-right font-semibold tabular-nums">
                  {share}%
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
