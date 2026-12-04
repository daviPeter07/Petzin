import {
  ChartCardSkeleton,
  KpiCardsSkeleton,
  PageHeaderSkeleton,
  SkeletonRegion,
} from '@/components/skeleton/page-skeletons';

export default function Loading() {
  return (
    <SkeletonRegion label="Carregando painel">
      <PageHeaderSkeleton actions={2} />
      <KpiCardsSkeleton />
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCardSkeleton className="lg:col-span-2" />
        <ChartCardSkeleton />
        <ChartCardSkeleton className="lg:col-span-2" />
        <ChartCardSkeleton />
      </div>
    </SkeletonRegion>
  );
}
