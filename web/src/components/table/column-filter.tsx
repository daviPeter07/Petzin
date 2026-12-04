'use client';

import { SearchIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ALL_FILTER_VALUE, FILTER_DEBOUNCE_MS } from '@/constants/table';
import { cn } from '@/lib/utils';

export type ColumnFilterConfig =
  | { key: string; type: 'text'; placeholder?: string }
  | { key: string; type: 'date' }
  | {
      key: string;
      type: 'select';
      options: readonly { value: string; label: string }[];
    };

type ColumnFilterProps = {
  config: ColumnFilterConfig;
  label: string;
  value: string;
  onChange: (value: string) => void;
  variant?: 'underline' | 'default';
  className?: string;
};

export function ColumnFilter({
  config,
  label,
  value,
  onChange,
  variant = 'default',
  className,
}: ColumnFilterProps) {
  if (config.type === 'select') {
    const items = [
      { value: ALL_FILTER_VALUE, label: 'Todos' },
      ...config.options,
    ];

    return (
      <Select
        items={items}
        value={value || ALL_FILTER_VALUE}
        onValueChange={(next) =>
          onChange(!next || next === ALL_FILTER_VALUE ? '' : next)
        }
      >
        <SelectTrigger
          aria-label={`Filtrar por ${label.toLowerCase()}`}
          className={cn(
            'w-full font-normal',
            variant === 'underline' &&
              'h-7 rounded-none border-0 border-b bg-transparent px-0 shadow-none dark:bg-transparent',
            className,
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (config.type === 'date') {
    return (
      <Input
        type="date"
        aria-label={`Filtrar por ${label.toLowerCase()}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'font-normal',
          variant === 'underline' &&
            'h-7 rounded-none border-0 border-b bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent',
          className,
        )}
      />
    );
  }

  return (
    <TextFilter
      label={label}
      placeholder={config.placeholder ?? 'Filtrar…'}
      value={value}
      onChange={onChange}
      variant={variant}
      className={className}
    />
  );
}

function TextFilter({
  label,
  placeholder,
  value,
  onChange,
  variant,
  className,
}: Omit<ColumnFilterProps, 'config'> & { placeholder: string }) {
  const [draft, setDraft] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // "Limpar filtros" changes the URL from outside; the field follows it.
  if (value !== syncedValue) {
    setSyncedValue(value);
    setDraft(value);
  }

  const change = (next: string) => {
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(next.trim()), FILTER_DEBOUNCE_MS);
  };

  return (
    <div className={cn('relative', className)}>
      <SearchIcon
        aria-hidden
        className={cn(
          'text-muted-foreground pointer-events-none absolute top-1/2 size-3.5 -translate-y-1/2',
          variant === 'underline' ? 'left-0' : 'left-3',
        )}
      />
      <Input
        type="search"
        aria-label={`Filtrar por ${label.toLowerCase()}`}
        placeholder={placeholder}
        value={draft}
        onChange={(event) => change(event.target.value)}
        className={cn(
          'font-normal',
          variant === 'underline'
            ? 'h-7 rounded-none border-0 border-b bg-transparent pr-0 pl-5 shadow-none focus-visible:ring-0 dark:bg-transparent'
            : 'pl-8',
        )}
      />
    </div>
  );
}
