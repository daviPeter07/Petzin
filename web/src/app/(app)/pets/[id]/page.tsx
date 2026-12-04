import type { Metadata } from 'next';
import { PetDetailsView } from './components/pet-details-view';

export const metadata: Metadata = { title: 'Pet' };

export default async function PetDetailsPage({
  params,
}: PageProps<'/pets/[id]'>) {
  const { id } = await params;
  return <PetDetailsView id={id} />;
}
