import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';

export const metadata: Metadata = { title: 'Reservas' };

export default function ReservationsPage() {
  return (
    <PageHeader
      title="Reservas"
      description="Novas reservas, filtros por período e cancelamentos."
    />
  );
}
