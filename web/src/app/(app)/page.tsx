import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';

export const metadata: Metadata = { title: 'Painel' };

export default function DashboardPage() {
  return (
    <PageHeader
      title="Painel"
      description="Entradas, saídas e ocupação dos canis."
    />
  );
}
