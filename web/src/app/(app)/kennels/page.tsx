import type { Metadata } from 'next';
import { Suspense } from 'react';
import { KennelsSkeleton } from '@/components/skeleton/page-skeletons';
import { KennelsView } from './components/kennels-view';

export const metadata: Metadata = { title: 'Canis' };

export default function KennelsPage() {
  // The board reads ?status= from the URL.
  return (
    <Suspense fallback={<KennelsSkeleton />}>
      <KennelsView />
    </Suspense>
  );
}
