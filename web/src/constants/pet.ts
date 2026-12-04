import {
  BirdIcon,
  CatIcon,
  DogIcon,
  PawPrintIcon,
  RabbitIcon,
  type LucideIcon,
} from 'lucide-react';
import { normalizeSearchText } from '@/utils/search-text';

// Species are registered by the front desk; known names get their own icon.
const SPECIES_ICONS: Record<string, LucideIcon> = {
  cachorro: DogIcon,
  cao: DogIcon,
  gato: CatIcon,
  coelho: RabbitIcon,
  passaro: BirdIcon,
  calopsita: BirdIcon,
};

export function speciesIcon(name: string): LucideIcon {
  return SPECIES_ICONS[normalizeSearchText(name)] ?? PawPrintIcon;
}
