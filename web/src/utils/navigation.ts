import type { NavigationGroup, NavigationItem } from '@/constants/navigation';

export type NavigationSection = {
  group?: NavigationGroup;
  items: NavigationItem[];
};

/** Detail pages (a pet's record) keep their screen highlighted. */
export function isAtHref(pathname: string, href: string) {
  return href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`);
}

/** Consecutive items of the same group become one section, keeping the menu order. */
export function groupNavigation(items: NavigationItem[]): NavigationSection[] {
  return items.reduce<NavigationSection[]>((sections, item) => {
    const last = sections.at(-1);
    if (last && last.group === item.group) last.items.push(item);
    else sections.push({ group: item.group, items: [item] });
    return sections;
  }, []);
}

export function isEditableElement(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}
