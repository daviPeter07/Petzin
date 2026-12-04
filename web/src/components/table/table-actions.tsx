'use client';

import { EyeIcon, PencilIcon, Trash2Icon, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type TableActionsProps = {
  itemName: string;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  deleteLabel?: string;
  deleteIcon?: LucideIcon;
  className?: string;
};

export function TableActions({
  itemName,
  onView,
  onEdit,
  onDelete,
  deleteLabel = 'Excluir',
  deleteIcon: DeleteIcon = Trash2Icon,
  className,
}: TableActionsProps) {
  return (
    <div className={cn('flex items-center justify-end gap-1', className)}>
      {onView && (
        <Button
          variant="ghost"
          size="icon"
          className="text-primary hover:bg-primary/10 hover:text-primary size-8"
          onClick={onView}
          title="Ver detalhes"
          aria-label={`Ver detalhes de ${itemName}`}
        >
          <EyeIcon />
        </Button>
      )}
      {onEdit && (
        <Button
          variant="ghost"
          size="icon"
          className="text-warning hover:bg-warning/10 hover:text-warning size-8"
          onClick={onEdit}
          title="Editar"
          aria-label={`Editar ${itemName}`}
        >
          <PencilIcon />
        </Button>
      )}
      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive size-8"
          onClick={onDelete}
          title={deleteLabel}
          aria-label={`${deleteLabel} ${itemName}`}
        >
          <DeleteIcon />
        </Button>
      )}
    </div>
  );
}
