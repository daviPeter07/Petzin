import {
  CalendarClockIcon,
  HouseIcon,
  PawPrintIcon,
  WrenchIcon,
} from 'lucide-react';
import type { SummaryCard } from '@/components/summary-cards';
import type { Kennel } from '@/schemas/kennel';

export function kennelSummaryCards(kennels: Kennel[] = []): SummaryCard[] {
  const count = (status: Kennel['status']) =>
    String(kennels.filter((kennel) => kennel.status === status).length);
  return [
    {
      key: 'free',
      label: 'Livres hoje',
      value: count('FREE'),
      icon: HouseIcon,
    },
    {
      key: 'occupied',
      label: 'Ocupados hoje',
      value: count('OCCUPIED'),
      icon: PawPrintIcon,
      tone: 'highlight',
    },
    {
      key: 'inactive',
      label: 'Inativos',
      value: count('INACTIVE'),
      icon: WrenchIcon,
      tone: 'warning',
    },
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
