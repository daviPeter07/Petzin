'use client';

import { TriangleAlertIcon } from 'lucide-react';
import { useState } from 'react';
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
import { handleApiError } from '@/schemas/base';

export type DeleteTexts = {
  title: string;
  description: string;
  confirmLabel?: string;
  pendingLabel?: string;
};

type DeleteConfirmDialogProps = DeleteTexts & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName?: string;
  onConfirm: () => Promise<void> | void;
};

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Excluir',
  pendingLabel = 'Excluindo…',
  itemName,
  onConfirm,
}: DeleteConfirmDialogProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string>();

  const changeOpen = (next: boolean) => {
    if (isPending) return;
    setError(undefined);
    onOpenChange(next);
  };

  const confirm = async () => {
    setIsPending(true);
    setError(undefined);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (cause) {
      setError(handleApiError(cause));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="bg-destructive/10 text-destructive grid size-10 shrink-0 place-items-center rounded-full">
              <TriangleAlertIcon className="size-5" />
            </span>
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription className="pt-2">
            {description}
            {itemName && (
              <span className="text-foreground mt-2 block font-medium">
                {itemName}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <FormAlert message={error} />

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => changeOpen(false)}
            disabled={isPending}
          >
            Voltar
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={isPending}>
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
