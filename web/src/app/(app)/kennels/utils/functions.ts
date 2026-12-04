import {
  CalendarClockIcon,
  HouseIcon,
  PawPrintIcon,
  WrenchIcon,
} from 'lucide-react';
import type { SummaryCard } from '@/components/summary-cards';
import type { Kennel, KennelStatus } from '@/schemas/kennel';
import { KENNELS_PATH } from './constants';

/** Free, occupied and inactive filter the board. */
export function kennelSummaryCards(
  kennels: Kennel[] = [],
  activeStatus: KennelStatus | null = null,
): SummaryCard[] {
  const filterCard = (
    status: KennelStatus,
    card: Omit<SummaryCard, 'value' | 'href' | 'active'>,
  ): SummaryCard => ({
    ...card,
    value: String(kennels.filter((kennel) => kennel.status === status).length),
    href: `${KENNELS_PATH}?status=${status}`,
    active: activeStatus === status,
  });
  return [
    filterCard('FREE', { key: 'free', label: 'Livres hoje', icon: HouseIcon }),
    filterCard('OCCUPIED', {
      key: 'occupied',
      label: 'Ocupados hoje',
      icon: PawPrintIcon,
    }),
    filterCard('INACTIVE', {
      key: 'inactive',
      label: 'Inativos',
      icon: WrenchIcon,
    }),
    {
      key: 'next',
      label: 'Com estadia marcada',
      value: String(kennels.filter((kennel) => kennel.nextStay).length),
      icon: CalendarClockIcon,
    },
  ];
}

/** A kennel can only be switched off with no stay in progress or ahead. */
export function deactivationBlocker(kennel: Kennel): string | null {
  if (!kennel.active || kennel.upcomingStays === 0) return null;
  return kennel.upcomingStays === 1
    ? 'Tem uma reserva em andamento ou por vir.'
    : `Tem ${kennel.upcomingStays} reservas em andamento ou por vir.`;
}
