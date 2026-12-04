import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A KPI that is also a filter: it grows and changes color on hover so it reads as clickable,
 * and stays outlined while its filter is the one applied. The link covers the card; anything
 * interactive inside it (a tooltip) needs `relative z-10` to stay reachable.
 */
export function KpiFilterCard({
  href,
  label,
  active = false,
  className,
  children,
}: {
  href: string;
  /** Read by screen readers, e.g. "Filtrar: entradas hoje". */
  label: string;
  active?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'group/kpi relative rounded-xl transition-transform duration-150 hover:scale-[1.03] has-[>a:focus-visible]:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100',
        'hover:[&>[data-slot=card]]:ring-primary/40 [&>[data-slot=card]]:h-full [&>[data-slot=card]]:transition-colors hover:[&>[data-slot=card]]:bg-[color-mix(in_oklab,var(--color-primary)_8%,var(--color-card))]',
        active &&
          '[&>[data-slot=card]]:ring-primary [&>[data-slot=card]]:bg-[color-mix(in_oklab,var(--color-primary)_8%,var(--color-card))] [&>[data-slot=card]]:ring-2',
        className,
      )}
    >
      {children}
      <Link
        href={href}
        scroll={false}
        aria-label={label}
        aria-current={active ? 'true' : undefined}
        className="focus-visible:ring-ring absolute inset-0 cursor-pointer rounded-xl outline-none focus-visible:ring-2"
      />
    </div>
  );
}
