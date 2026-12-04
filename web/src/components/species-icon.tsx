import { createElement } from 'react';
import type { LucideProps } from 'lucide-react';
import { speciesIcon } from '@/constants/pet';

/** The icon of a species by its name, paw print for the ones without their own. */
export function SpeciesIcon({
  name,
  ...props
}: LucideProps & { name: string }) {
  return createElement(speciesIcon(name), props);
}
