'use client';

import Link from 'next/link';
import { PowerIcon, PowerOffIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { StatusChip } from '@/components/details/status-chip';
import { PetAvatar } from '@/components/pet-avatar';
import { DeleteConfirmDialog } from '@/components/table/delete-confirm-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { KENNEL_STATUS } from '@/constants/kennel';
import { useSetKennelActive } from '@/hooks/use-kennels';
import { formatDateBR } from '@/lib/format';
import { cn } from '@/lib/utils';
import { handleApiError } from '@/schemas/base';
import type { Kennel } from '@/schemas/kennel';
import { deactivateKennelTexts, kennelAnchor } from '../utils/constants';
import { deactivationBlocker } from '../utils/functions';

const dayMonth = (date: string) => formatDateBR(date).slice(0, 5);

export function KennelCard({
  kennel,
  highlighted = false,
}: {
  kennel: Kennel;
  /** Opened from a reservation's kennel link: scrolled into view and outlined. */
  highlighted?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const setActive = useSetKennelActive();
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stay = kennel.currentStay;
  const blocker = deactivationBlocker(kennel);

  useEffect(() => {
    if (highlighted) ref.current?.scrollIntoView({ block: 'center' });
  }, [highlighted]);

  const activate = async () => {
    setError(null);
    try {
      await setActive.mutateAsync({ id: kennel.id, active: true });
    } catch (cause) {
      setError(handleApiError(cause));
    }
  };

  return (
    <Card
      ref={ref}
      id={kennelAnchor(kennel.number)}
      className={cn(
        'scroll-mt-20 gap-3 p-4',
        highlighted && 'ring-primary ring-2',
        kennel.status === 'OCCUPIED' && 'border-tertiary/50',
        !kennel.active && 'bg-muted/50',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold">
          Canil {kennel.number}
        </h2>
        <StatusChip {...KENNEL_STATUS[kennel.status]} />
      </div>

      <div className="min-h-20 space-y-2 text-sm">
        {stay ? (
          <>
            <div className="flex items-center gap-2">
              <span className="flex -space-x-2">
                {stay.pets.map((pet) => (
                  <PetAvatar
                    key={pet.id}
                    name={pet.name}
                    species={pet.species}
                    photoUrl={pet.photoUrl}
                    className="ring-card size-8 ring-2"
                  />
                ))}
              </span>
              <span className="font-medium">
                {stay.pets.map((pet) => pet.name).join(' e ')}
              </span>
            </div>
            <p className="text-muted-foreground">
              {stay.owner.name} · sai em {dayMonth(stay.checkOut)}
            </p>
            <Link
              href={`/reservations/${stay.reservationId}`}
              className="text-primary font-medium hover:underline"
            >
              Reserva #{stay.code}
            </Link>
          </>
        ) : (
          <p className="text-muted-foreground">
            {kennel.active
              ? 'Sem hóspedes hoje.'
              : 'Fora de uso: não recebe reservas.'}
          </p>
        )}
        {kennel.nextStay && (
          <p className="text-muted-foreground">
            Próxima:{' '}
            <Link
              href={`/reservations/${kennel.nextStay.reservationId}`}
              className="text-foreground hover:underline"
            >
              #{kennel.nextStay.code}
            </Link>{' '}
            de {dayMonth(kennel.nextStay.checkIn)} a{' '}
            {dayMonth(kennel.nextStay.checkOut)}
          </p>
        )}
      </div>

      <div className="space-y-1.5 border-t pt-3">
        {kennel.active ? (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-destructive w-full"
            disabled={Boolean(blocker)}
            onClick={() => setIsDeactivateOpen(true)}
          >
            <PowerOffIcon />
            Desativar
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            disabled={setActive.isPending}
            onClick={activate}
          >
            <PowerIcon />
            {setActive.isPending ? 'Ativando…' : 'Ativar'}
          </Button>
        )}
        {blocker && (
          <p className="text-muted-foreground text-center text-xs">{blocker}</p>
        )}
        {error && (
          <p role="alert" className="text-destructive text-center text-xs">
            {error}
          </p>
        )}
      </div>

      <DeleteConfirmDialog
        open={isDeactivateOpen}
        onOpenChange={setIsDeactivateOpen}
        {...deactivateKennelTexts(kennel.number)}
        onConfirm={async () => {
          await setActive.mutateAsync({ id: kennel.id, active: false });
        }}
      />
    </Card>
  );
}
