import { MORE_TAB } from '@/constants/navigation';

const CENTER = 'dashboard';

/** The most used first; the ones after the third only show in Mais. */
const PRIORITY = ['reservations', 'owners', 'pets', 'settings'];

const MAX_SCREENS = 3;

/**
 * Tabs of the phone dock: the Painel in the middle, up to three screens around it
 * and Mais at the end, which opens every screen.
 */
export function pickMobileTabs(keys: string[]): string[] {
  const order = PRIORITY.filter((key) => keys.includes(key));
  const center = keys.includes(CENTER) ? CENTER : order.shift();
  const around = [...order.slice(0, MAX_SCREENS), MORE_TAB];

  if (!center) return [MORE_TAB];

  const half = Math.floor(around.length / 2);
  return [...around.slice(0, half), center, ...around.slice(half)];
}
