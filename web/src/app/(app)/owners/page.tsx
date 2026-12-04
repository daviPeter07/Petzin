import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';

export const metadata: Metadata = { title: 'Tutores' };

export default function ReservationsPage() {
  return (
    <PageHeader
      title="Tutores"
    />
  );
}
