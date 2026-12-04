'use client';

import { FormAlert } from '@/components/form/form-alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  CANCEL_LABEL,
  COLUMNS_CLASSES,
  PENDING_LABEL,
  SIZE_CLASSES,
  SUBMIT_LABELS,
} from './utils/constants';
import type { CreateEditModalProps } from './utils/types';

/** Frame of every create/edit form: title, fields, error and the Cancelar / Criar buttons. */
export function CreateEditModal({
  open,
  onOpenChange,
  mode,
  title,
  description,
  submitLabel,
  isSubmitting = false,
  error,
  onSubmit,
  size = 'md',
  columns = 1,
  children,
}: CreateEditModalProps) {
  const changeOpen = (next: boolean) => {
    if (!isSubmitting) onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent
        className={cn(
          'max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0',
          SIZE_CLASSES[size],
        )}
      >
        <form
          noValidate
          onSubmit={onSubmit}
          className="flex max-h-[calc(100dvh-2rem)] flex-col"
        >
          <DialogHeader className="from-primary/10 to-background border-b bg-linear-to-b px-6 pt-6 pb-4">
            <DialogTitle className="font-heading text-lg">{title}</DialogTitle>
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>

          <div className="space-y-4 overflow-y-auto px-6 py-5">
            <FormAlert message={error} />
            <div className={cn('grid gap-4', COLUMNS_CLASSES[columns])}>
              {children}
            </div>
          </div>

          <DialogFooter className="m-0 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => changeOpen(false)}
              disabled={isSubmitting}
            >
              {CANCEL_LABEL}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? PENDING_LABEL
                : (submitLabel ?? SUBMIT_LABELS[mode])}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
