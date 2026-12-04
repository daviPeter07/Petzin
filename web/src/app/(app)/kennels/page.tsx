import type { Metadata } from 'next';
import { KennelsView } from './components/kennels-view';

export const metadata: Metadata = { title: 'Canis' };

export default function KennelsPage() {
  return <KennelsView />;
}
