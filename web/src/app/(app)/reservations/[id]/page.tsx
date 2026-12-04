import type { Metadata } from 'next';
import { ReservationDetailsView } from './components/reservation-details-view';

export const metadata: Metadata = { title: 'Reserva' };

export default async function ReservationDetailsPage({
  params,
}: PageProps<'/reservations/[id]'>) {
  const { id } = await params;
  return <ReservationDetailsView id={id} />;
}
