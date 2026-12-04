'use client';

import { CalendarIcon } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PERIOD_OPTIONS } from '@/constants/period';
import { usePeriod } from '@/hooks/use-period';
import { cn } from '@/lib/utils';

/** Period filter for any screen or table; reads and writes `?period=` in the URL. */
export function PeriodFilter({ className }: { className?: string }) {
  const [period, setPeriod] = usePeriod();

  return (
    <Select
      items={PERIOD_OPTIONS}
      value={period}
      onValueChange={(value) => value && setPeriod(value)}
    >
      <SelectTrigger
        aria-label="Período"
        className={cn('h-9 flex-1 sm:min-w-44 sm:flex-none', className)}
      >
        <CalendarIcon aria-hidden className="text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {PERIOD_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
