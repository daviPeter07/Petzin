import { LayoutDashboardIcon, type LucideIcon } from 'lucide-react';

export type NavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const navigation: NavigationItem[] = [
  { title: 'Painel', href: '/', icon: LayoutDashboardIcon },
];
