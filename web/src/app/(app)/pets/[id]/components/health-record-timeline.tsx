'use client';

import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { StatusChip } from '@/components/details/status-chip';
import { DeleteConfirmDialog } from '@/components/table/delete-confirm-dialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { HEALTH_RECORD_TYPE } from '@/constants/health-record';
import { useDeleteHealthRecord } from '@/hooks/use-pets';
import { formatDateBR } from '@/lib/format';
import type { HealthRecord } from '@/schemas/health-record';
import { DELETE_HEALTH_RECORD_TEXTS } from '../../utils/constants';
import { useHealthRecords } from '../../utils/functions';

const recordName = (record: HealthRecord) =>
  `${HEALTH_RECORD_TYPE[record.type].label} de ${formatDateBR(record.recordedOn)}`;

export function HealthRecordTimeline({ petId }: { petId: string }) {
  const { data: records, isPending, isError } = useHealthRecords(petId);
  const deleteRecord = useDeleteHealthRecord(petId);
  const [removing, setRemoving] = useState<HealthRecord>();

  if (isPending) {
    return (
      <div
        role="status"
        aria-label="Carregando histórico"
        className="space-y-3"
      >
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-destructive text-sm">
        Não foi possível carregar o histórico.
      </p>
    );
  }

  if (records.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">Nada registrado ainda.</p>
    );
  }

  return (
    <>
      <ol className="space-y-4 border-l pl-4">
        {records.map((record) => (
          <li key={record.id} className="relative">
            <span
              aria-hidden
              className="bg-primary ring-background absolute top-1.5 -left-[21px] size-2.5 rounded-full ring-4"
            />
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip {...HEALTH_RECORD_TYPE[record.type]} />
              <time
                className="text-muted-foreground text-sm"
                dateTime={record.recordedOn}
              >
                {formatDateBR(record.recordedOn)}
              </time>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive ml-auto size-7"
                aria-label={`Remover ${recordName(record)}`}
                onClick={() => setRemoving(record)}
              >
                <Trash2Icon />
              </Button>
            </div>
            <p className="mt-1 text-sm whitespace-pre-line">
              {record.description}
            </p>
          </li>
        ))}
      </ol>

      <DeleteConfirmDialog
        open={removing !== undefined}
        onOpenChange={(open) => !open && setRemoving(undefined)}
        {...DELETE_HEALTH_RECORD_TEXTS}
        itemName={removing && recordName(removing)}
        onConfirm={async () => {
          if (removing) await deleteRecord.mutateAsync(removing.id);
        }}
      />
    </>
  );
}
