import { CatIcon, DogIcon, PawPrintIcon, type LucideIcon } from 'lucide-react';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DashboardEmpty } from './dashboard-empty';
import { SPECIES_LABELS } from '@/app/(app)/(dashboard)/utils/constants';
import { shareOf } from '@/app/(app)/(dashboard)/utils/functions';
import type {
  DashboardData,
  DashboardSpecies,
} from '@/app/(app)/(dashboard)/utils/types';

const SPECIES_ICONS: Record<DashboardSpecies, LucideIcon> = {
  DOG: DogIcon,
  CAT: CatIcon,
  OTHER: PawPrintIcon,
};

export function DashboardSpeciesCard({
  stays,
}: {
  stays: DashboardData['staysBySpecies'];
}) {
  const total = stays.reduce((sum, item) => sum + item.stays, 0);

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
          description="A divisão entre cães, gatos e outros aparece com as reservas."
        />
      ) : (
        <ul className="space-y-4 px-4">
          {stays.map(({ species, stays: count }) => {
            const Icon = SPECIES_ICONS[species];
            const share = shareOf(count, total);

            return (
              <li key={species} className="flex items-center gap-3 text-sm">
                <Icon aria-hidden className="text-muted-foreground size-4" />
                <span className="w-14">{SPECIES_LABELS[species]}</span>
                <div
                  role="progressbar"
                  aria-label={SPECIES_LABELS[species]}
                  aria-valuenow={share}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="bg-secondary h-2.5 flex-1 overflow-hidden rounded-full"
                >
                  <div
                    className="bg-primary h-full rounded-full"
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
