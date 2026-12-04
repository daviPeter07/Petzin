'use client';

import { PageHeader } from '@/components/layout/page-header';
import { KennelsSkeleton } from '@/components/skeleton/page-skeletons';
import { SummaryCards } from '@/components/summary-cards';
import { useKennels } from '@/hooks/use-kennels';
import { kennelSummaryCards } from '../utils/functions';
import { KennelCard } from './kennel-card';

export function KennelsView() {
  const { data: kennels, isPending, isError } = useKennels();

  if (isPending) return <KennelsSkeleton />;

  return (
    <>
      <PageHeader
        title="Canis"
        description="Quem está em cada canil hoje, a próxima estadia e quais estão em uso."
      />

      <SummaryCards cards={kennelSummaryCards(kennels)} />

      {isError ? (
        <p className="text-destructive text-sm">
          Não foi possível carregar os canis.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {kennels.map((kennel) => (
            <li key={kennel.id}>
              <KennelCard kennel={kennel} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
