'use client';

import { formatCurrencyBR } from '@/lib/format';
import { handleApiError } from '@/schemas/base';
import { useAvailability } from '../utils/functions';

/** Nights, price and free kennels for the chosen dates, straight from the API. */
export function AvailabilitySummary({
  checkIn,
  checkOut,
}: {
  checkIn: string;
  checkOut: string;
}) {
  const availability = useAvailability(checkIn, checkOut);
  const data = availability.data;

  const value = (text: string | number | undefined) =>
    availability.isFetching ? '…' : (text ?? '-');

  return (
    <div className="space-y-2 sm:col-span-2" aria-live="polite">
      <dl className="bg-muted/60 grid grid-cols-3 gap-3 rounded-xl p-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Diárias</dt>
          <dd className="font-heading text-lg font-semibold">
            {value(data?.nights)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Diária do canil</dt>
          <dd className="font-heading text-lg font-semibold">
            {value(data && formatCurrencyBR(data.dailyRate))}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Total</dt>
          <dd className="font-heading text-primary text-lg font-bold">
            {value(data && formatCurrencyBR(data.total))}
          </dd>
        </div>
      </dl>
      {availability.isError ? (
        <p className="text-destructive text-sm">
          {handleApiError(availability.error)}
        </p>
      ) : data && !data.available ? (
        <p className="text-destructive text-sm font-medium">
          Hotel lotado nesse período: nenhum canil fica livre em todas as
          noites.
        </p>
      ) : data ? (
        <p className="text-muted-foreground text-sm">
          {data.freeKennels}{' '}
          {data.freeKennels === 1 ? 'canil livre' : 'canis livres'} no período.
        </p>
      ) : null}
    </div>
  );
}
