import type { Metadata } from 'next';
import { PetsView } from './components/pets-view';

export const metadata: Metadata = { title: 'Pets' };

export default function PetsPage() {
  return <PetsView />;
}
