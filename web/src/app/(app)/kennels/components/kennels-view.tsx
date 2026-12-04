'use client';

import { PageHeader } from '@/components/layout/page-header';
import { KennelsSkeleton } from '@/components/skeleton/page-skeletons';
import { SummaryCards } from '@/components/summary-cards';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { useSyncExternalStore } from 'react';
import { useKennels } from '@/hooks/use-kennels';
import { KENNEL_STATUS } from '@/constants/kennel';
import { KENNEL_STATUS_FILTERS, kennelAnchor } from '../utils/constants';
import { kennelSummaryCards } from '../utils/functions';
import { KennelCard } from './kennel-card';

export function KennelsView() {
  const { data: kennels, isPending, isError } = useKennels();
  const [status] = useQueryState(
    'status',
    parseAsStringLiteral(KENNEL_STATUS_FILTERS),
  );
  const hash = useLocationHash();

  if (isPending) return <KennelsSkeleton />;

  const visible = status
    ? (kennels ?? []).filter((kennel) => kennel.status === status)
    : (kennels ?? []);

  return (
    <>
      <PageHeader
        title="Canis"
        description="Quem está em cada canil hoje, a próxima estadia e quais estão em uso."
      />

      <SummaryCards cards={kennelSummaryCards(kennels, status)} />

      {isError ? (
        <p className="text-destructive text-sm">
          Não foi possível carregar os canis.
        </p>
      ) : visible.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Nenhum canil {KENNEL_STATUS[status!].label.toLowerCase()} hoje.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {visible.map((kennel) => (
            <li key={kennel.id}>
              <KennelCard
                kennel={kennel}
                highlighted={hash === `#${kennelAnchor(kennel.number)}`}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const subscribeToHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

/** "#canil-3" when the page is opened from a reservation's kennel link. */
function useLocationHash() {
  return useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => '',
  );
}
