import {
  CalendarPlusIcon,
  PawPrintIcon,
  UserPlusIcon,
  type LucideIcon,
} from 'lucide-react';

export type QuickCreateItem = {
  key: string;
  label: string;
  description: string;
  /** Opens the screen with its create modal (`?action=create`). */
  href: string;
  icon: LucideIcon;
};

export const QUICK_CREATE_ITEMS: QuickCreateItem[] = [
  {
    key: 'reservation',
    label: 'Nova reserva',
    description: 'Tutor, pets e período',
    href: '/reservations?action=create',
    icon: CalendarPlusIcon,
  },
  {
    key: 'owner',
    label: 'Novo tutor',
    description: 'Nome e telefone',
    href: '/owners?action=create',
    icon: UserPlusIcon,
  },
  {
    key: 'pet',
    label: 'Novo pet',
    description: 'Espécie, raça e tutor',
    href: '/pets?action=create',
    icon: PawPrintIcon,
  },
];
