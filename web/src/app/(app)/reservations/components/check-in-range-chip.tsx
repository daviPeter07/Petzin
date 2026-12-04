import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDateBR } from '@/lib/format';

/** The check-in range the dashboard's KPI opens the table with; it has no column filter of its own. */
export function CheckInRangeChip({
  from,
  to,
  onClear,
}: {
  from?: string;
  to?: string;
  onClear: () => void;
}) {
  if (!from && !to) return null;
  const label =
    from && to
      ? `Entrada de ${formatDateBR(from)} a ${formatDateBR(to)}`
      : from
        ? `Entrada a partir de ${formatDateBR(from)}`
        : `Entrada até ${formatDateBR(to!)}`;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClear}
      aria-label={`Remover filtro: ${label}`}
    >
      {label}
      <XIcon />
    </Button>
  );
}
