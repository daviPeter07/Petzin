import { CheckIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type StepperProps = {
  steps: readonly string[];
  /** Zero-based index of the step on screen. */
  current: number;
  className?: string;
};

/** Where the user is in a form split into steps: done, current and still ahead. */
export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <ol
      aria-label="Etapas"
      className={cn('flex items-center gap-2', className)}
    >
      {steps.map((step, index) => {
        const state =
          index < current ? 'done' : index === current ? 'current' : 'next';
        return (
          <li
            key={step}
            aria-current={state === 'current' ? 'step' : undefined}
            className="flex flex-1 items-center gap-2 last:flex-none"
          >
            <span
              className={cn(
                'grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold ring-1',
                state === 'done' &&
                  'bg-primary text-primary-foreground ring-primary',
                state === 'current' &&
                  'bg-primary/10 text-primary ring-primary',
                state === 'next' && 'text-muted-foreground ring-border',
              )}
            >
              {state === 'done' ? (
                <CheckIcon aria-hidden className="size-3.5" />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={cn(
                'text-sm whitespace-nowrap',
                state === 'next' ? 'text-muted-foreground' : 'font-medium',
              )}
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <span aria-hidden className="bg-border h-px flex-1" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
