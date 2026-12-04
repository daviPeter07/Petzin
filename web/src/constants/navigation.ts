import {
  CalendarDaysIcon,
  DogIcon,
  GripIcon,
  HouseIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react';

export type NavigationGroup = 'registrations' | 'hotel';

export type NavigationItem = {
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
  group?: NavigationGroup;
  shortcut: string;
};

export const NAVIGATION_GROUP_LABELS: Record<NavigationGroup, string> = {
  registrations: 'Cadastros',
  hotel: 'Hotel',
};

export const navigation: NavigationItem[] = [
  {
    key: 'dashboard',
    title: 'Painel',
    href: '/',
    icon: LayoutDashboardIcon,
    description: 'Entradas e saídas do dia e ocupação dos canis.',
    shortcut: '1',
  },
  {
    key: 'reservations',
    title: 'Reservas',
    href: '/reservations',
    icon: CalendarDaysIcon,
    description: 'Novas reservas, filtros por período e cancelamentos.',
    shortcut: '2',
  },
  {
    key: 'owners',
    title: 'Tutores',
    href: '/owners',
    icon: UsersIcon,
    description: 'Tutores, telefones e os pets de cada um.',
    group: 'registrations',
    shortcut: '3',
  },
  {
    key: 'pets',
    title: 'Pets',
    href: '/pets',
    icon: DogIcon,
    description: 'Fichas com espécie, raça e histórico médico.',
    group: 'registrations',
    shortcut: '4',
  },
  {
    key: 'kennels',
    title: 'Canis',
    href: '/kennels',
    icon: HouseIcon,
    description: 'Quem está em cada canil hoje e quais estão ativos.',
    group: 'hotel',
    shortcut: '5',
  },
  {
    key: 'settings',
    title: 'Configurações',
    href: '/settings',
    icon: SettingsIcon,
    description: 'Diária do hotel e histórico de valores.',
    group: 'hotel',
    shortcut: '6',
  },
];

export const MORE_TAB = 'more';

export const MORE_ITEM = { title: 'Mais', icon: GripIcon };
