import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
  PrimaryActionButton,
  PrimaryActionFab,
  type PrimaryActionProps,
} from './primary-action';

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** "Nova reserva": a button in the header, a floating + on phones. */
  primaryAction?: PrimaryActionProps;
};

export function PageHeader({
  title,
  description,
  actions,
  primaryAction,
}: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-muted-foreground text-sm">{description}</p>
        )}
      </div>
      {(actions || primaryAction) && (
        <div
          className={cn(
            'flex w-full items-center gap-2 sm:w-auto',
            // On phones the action alone moves to the floating +.
            !actions && 'max-md:hidden',
          )}
        >
          {actions}
          {primaryAction && <PrimaryActionButton {...primaryAction} />}
        </div>
      )}
      {primaryAction && <PrimaryActionFab {...primaryAction} />}
    </div>
  );
}
