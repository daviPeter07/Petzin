import type { Metadata } from 'next';
import { OwnersView } from './components/owners-view';

export const metadata: Metadata = { title: 'Tutores' };

export default function OwnersPage() {
  return <OwnersView />;
}
