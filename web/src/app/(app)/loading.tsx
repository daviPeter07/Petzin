import {
  KpiCardsSkeleton,
  PageHeaderSkeleton,
  SkeletonRegion,
  TableSkeleton,
} from '@/components/skeleton/page-skeletons';

export default function Loading() {
  return (
    <SkeletonRegion label="Carregando página">
      <PageHeaderSkeleton actions={1} />
      <KpiCardsSkeleton />
      <TableSkeleton />
    </SkeletonRegion>
  );
}
