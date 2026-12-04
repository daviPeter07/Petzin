import type { Metadata } from 'next';
import { OwnerDetailsView } from './components/owner-details-view';

export const metadata: Metadata = { title: 'Tutor' };

export default async function OwnerDetailsPage({
  params,
}: PageProps<'/owners/[id]'>) {
  const { id } = await params;
  return <OwnerDetailsView id={id} />;
}
