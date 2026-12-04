import { cn } from '@/lib/utils';

export type StatusTone =
  'success' | 'tertiary' | 'highlight' | 'warning' | 'danger' | 'muted';

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-primary/10 text-primary ring-primary/25',
  tertiary: 'bg-tertiary/15 text-foreground ring-tertiary/40',
  highlight: 'bg-highlight/30 text-foreground ring-highlight/60',
  warning: 'bg-warning/15 text-foreground ring-warning/40',
  danger: 'bg-destructive/10 text-destructive ring-destructive/25',
  muted: 'bg-muted text-muted-foreground ring-border',
};

export function StatusChip({
  tone,
  label,
}: {
  tone: StatusTone;
  label: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1',
        TONE_CLASSES[tone],
      )}
    >
      {label}
    </span>
  );
}
